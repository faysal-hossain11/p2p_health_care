import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import {
  BookingStatus, PackageBooking, PatientApiError, PatientAuthService, PatientProfile,
} from '../../services/patient-auth.service';

export type PatientTab = 'profile' | 'bookings' | 'appointments' | 'reports' | 'trends';

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const PAY_LABELS: Record<string, string> = { bkash: 'bKash', nagad: 'Nagad', card: 'Card' };
const MOBILE = /^(\+?88)?01[3-9]\d{8}$/;
const DEFAULT_HOTLINE = '09643 80 80 80';

/** Fields of the "Patient Registration" form, in the order they are sent to the API. */
const PROFILE_FIELDS = [
  'fullName', 'dateOfBirth', 'gender', 'alternatePhone', 'address', 'area', 'district', 'email',
  'nationalId', 'bloodGroup', 'guardianName', 'guardianRelation', 'emergencyName', 'emergencyRelation', 'emergencyPhone',
] as const;

@Component({
  selector: 'app-patient-dashboard',
  templateUrl: './patient-dashboard.component.html',
  styleUrl: './patient-dashboard.component.css',
})
export class PatientDashboardComponent implements OnInit, OnDestroy {
  tab: PatientTab = 'profile';
  patient: PatientProfile | null = null;

  readonly tabs: Array<{ key: PatientTab; label: string; icon: string }> = [
    { key: 'profile', label: 'Profile', icon: 'bi-person' },
    { key: 'bookings', label: 'Bookings', icon: 'bi-clipboard2-check' },
    { key: 'appointments', label: 'Appointments', icon: 'bi-heart-pulse' },
    { key: 'reports', label: 'Reports', icon: 'bi-file-earmark-text' },
    { key: 'trends', label: 'Trends', icon: 'bi-activity' },
  ];

  // ----- bookings -----
  bookings: PackageBooking[] = [];
  loadingBookings = true;
  bookingsError = '';
  cancellingRef: string | null = null;
  expandedRef: string | null = null;

  // ----- profile -----
  readonly genders = ['Male', 'Female', 'Other'];
  readonly bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  readonly relations = ['Father', 'Mother', 'Spouse', 'Son', 'Daughter', 'Brother', 'Sister', 'Relative', 'Friend', 'Other'];
  readonly today = new Date().toISOString().slice(0, 10);
  editing = false;
  savingProfile = false;
  profileErrors: Record<string, string> = {};
  profileForm: FormGroup;

  // ----- password -----
  showPassword = false;
  savingPassword = false;
  passwordErrors: Record<string, string> = {};
  passwordForm: FormGroup;

  readonly hotline = this.readHotline();
  private subs = new Subscription();

  constructor(
    private patientAuth: PatientAuthService,
    private route: ActivatedRoute,
    private router: Router,
    private toastr: ToastrService,
    fb: FormBuilder,
  ) {
    this.profileForm = fb.group({
      fullName: ['', [Validators.required, Validators.maxLength(100)]],
      dateOfBirth: [''],
      gender: [''],
      alternatePhone: ['', Validators.pattern(MOBILE)],
      address: ['', Validators.maxLength(255)],
      area: ['', Validators.maxLength(100)],
      district: ['', Validators.maxLength(100)],
      email: ['', [Validators.email, Validators.maxLength(150)]],
      nationalId: ['', Validators.maxLength(30)],
      bloodGroup: [''],
      guardianName: ['', Validators.maxLength(100)],
      guardianRelation: [''],
      emergencyName: ['', Validators.maxLength(100)],
      emergencyRelation: [''],
      emergencyPhone: ['', Validators.pattern(MOBILE)],
    });
    this.profileForm.disable();

    this.passwordForm = fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(72)]],
      confirmPassword: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.subs.add(this.route.data.subscribe((d) => (this.tab = (d['tab'] as PatientTab) ?? 'profile')));
    this.subs.add(this.patientAuth.patient$.subscribe((p) => {
      this.patient = p;
      if (p && !this.editing) this.fillProfileForm(p);
    }));

    // Refresh the profile from the server; this also detects an expired session.
    this.subs.add(this.patientAuth.refreshProfile().subscribe({ error: (e: PatientApiError) => this.handleAuthError(e) }));
    this.loadBookings();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  // ---------- header ----------

  get initials(): string {
    return (this.patient?.fullName ?? '?')
      .split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  }

  logout(): void {
    this.patientAuth.logout();
    this.toastr.info('You have been signed out.');
  }

  // ---------- profile ----------

  /** Completed years and remaining months from the date of birth. */
  get age(): { years: number; months: number } | null {
    const dob = this.profileForm.get('dateOfBirth')?.value || this.patient?.dateOfBirth;
    if (!dob) return null;
    const birth = new Date(dob);
    if (isNaN(birth.getTime())) return null;
    const now = new Date();
    let months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
    if (now.getDate() < birth.getDate()) months--;
    if (months < 0) return null;
    return { years: Math.floor(months / 12), months: months % 12 };
  }

  startEdit(): void {
    this.editing = true;
    this.profileErrors = {};
    this.profileForm.enable();
  }

  cancelEdit(): void {
    this.editing = false;
    this.profileErrors = {};
    this.profileForm.disable();
    if (this.patient) this.fillProfileForm(this.patient);
  }

  saveProfile(): void {
    this.profileErrors = {};
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }
    this.savingProfile = true;
    const v = this.profileForm.getRawValue();
    const body: Record<string, string> = {};
    for (const key of PROFILE_FIELDS) {
      body[key] = typeof v[key] === 'string' ? v[key].trim() : (v[key] ?? '');
    }
    this.subs.add(this.patientAuth.updateProfile(body as any).subscribe({
      next: (p) => {
        this.savingProfile = false;
        this.editing = false;
        this.profileForm.disable();
        this.fillProfileForm(p);
        this.toastr.success('Your profile has been updated.');
      },
      error: (e: PatientApiError) => {
        this.savingProfile = false;
        this.profileErrors = e.fields ?? {};
        this.toastr.error(e.message);
        this.handleAuthError(e);
      },
    }));
  }

  invalid(form: FormGroup, field: string, serverErrors: Record<string, string>): boolean {
    const c = form.get(field);
    return !!serverErrors[field] || (!!c && c.invalid && c.touched);
  }

  changePassword(): void {
    this.passwordErrors = {};
    const { currentPassword, newPassword, confirmPassword } = this.passwordForm.value;
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }
    if (newPassword !== confirmPassword) {
      this.passwordErrors = { confirmPassword: 'The new passwords do not match.' };
      return;
    }
    this.savingPassword = true;
    this.subs.add(this.patientAuth.changePassword(currentPassword, newPassword).subscribe({
      next: () => {
        this.savingPassword = false;
        this.passwordForm.reset();
        this.showPassword = false;
        this.toastr.success('Your password has been changed.');
      },
      error: (e: PatientApiError) => {
        this.savingPassword = false;
        this.passwordErrors = e.fields ?? {};
        if (!e.fields) this.toastr.error(e.message);
        this.handleAuthError(e);
      },
    }));
  }

  // ---------- bookings ----------

  loadBookings(): void {
    this.loadingBookings = true;
    this.bookingsError = '';
    this.subs.add(this.patientAuth.getBookings().subscribe({
      next: (rows) => {
        this.bookings = rows;
        this.loadingBookings = false;
      },
      error: (e: PatientApiError) => {
        this.loadingBookings = false;
        this.bookingsError = e.message;
        this.handleAuthError(e);
      },
    }));
  }

  statusLabel(s: BookingStatus): string {
    return STATUS_LABELS[s] ?? s;
  }

  paymentLabel(b: PackageBooking): string {
    return b.paymentStatus === 'paid' ? 'Paid' : b.paymentStatus === 'refunded' ? 'Refunded' : 'Unpaid';
  }

  payLabel(m: string | null): string {
    return m ? PAY_LABELS[m] ?? m : '—';
  }

  address(b: PackageBooking): string {
    return [
      b.houseNo && `House ${b.houseNo}`,
      b.roadNo && `Road ${b.roadNo}`,
      b.blockNo && `Block ${b.blockNo}`,
      b.addressLine, b.thanaName, b.districtName, b.country,
    ].filter(Boolean).join(', ');
  }

  canPay(b: PackageBooking): boolean {
    return b.paymentStatus === 'unpaid' && (b.bookingStatus === 'pending' || b.bookingStatus === 'confirmed');
  }

  toggleDetails(ref: string): void {
    this.expandedRef = this.expandedRef === ref ? null : ref;
  }

  /** No payment gateway is connected yet, so explain how to pay instead of pretending. */
  payNow(b: PackageBooking): void {
    this.toastr.info(
      `Online payment is coming soon. Please pay at the centre, or call ${this.hotline} and quote ${b.bookingRef}.`,
      'Pay for your booking',
      { timeOut: 8000 },
    );
  }

  cancel(b: PackageBooking): void {
    if (this.cancellingRef) return;
    if (!confirm(`Cancel booking ${b.bookingRef} for "${b.packageName}"?`)) return;

    this.cancellingRef = b.bookingRef;
    this.subs.add(this.patientAuth.cancelBooking(b.bookingRef).subscribe({
      next: (updated) => {
        this.cancellingRef = null;
        this.bookings = this.bookings.map((x) => (x.bookingRef === updated.bookingRef ? updated : x));
        this.toastr.success('Your booking has been cancelled.');
      },
      error: (e: PatientApiError) => {
        this.cancellingRef = null;
        this.toastr.error(e.message);
        this.handleAuthError(e);
      },
    }));
  }

  // ---------- internals ----------

  private fillProfileForm(p: PatientProfile): void {
    const values: Record<string, string> = {};
    for (const key of PROFILE_FIELDS) {
      values[key] = ((p as any)[key] ?? '') as string;
    }
    this.profileForm.reset(values);
    if (!this.editing) this.profileForm.disable();
  }

  private handleAuthError(e: PatientApiError): void {
    if (e?.status === 401) {
      this.toastr.info('Your sign-in has expired. Please sign in again.');
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
    }
  }

  private readHotline(): string {
    try {
      const hotline = JSON.parse(localStorage.getItem('companyInfo') ?? '{}')?.hotline;
      return typeof hotline === 'string' && hotline.trim() ? hotline.trim() : DEFAULT_HOTLINE;
    } catch {
      return DEFAULT_HOTLINE;
    }
  }
}
