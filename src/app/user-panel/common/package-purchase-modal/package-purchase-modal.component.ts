import {
  Component, ElementRef, EventEmitter, HostListener, Input, OnDestroy, OnInit, Output, ViewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { HealthPackageService, LocationOption } from '../../services/health-package.service';
import { PatientApiError, PatientAuthService } from '../../services/patient-auth.service';

type PurchaseStep = 'details' | 'payment' | 'done';
type PayMethod = 'bkash' | 'nagad' | 'card';

@Component({
  selector: 'app-package-purchase-modal',
  templateUrl: './package-purchase-modal.component.html',
  styleUrl: './package-purchase-modal.component.css',
})
export class PackagePurchaseModalComponent implements OnInit, OnDestroy {
  @Input() packageNo = 0;
  @Input() packageName = '';
  @Input() testCount = 0;
  @Input() packagePrice = 0;
  /** Gift mode: the signed-in patient books the package for someone else (the recipient). */
  @Input() gift = false;
  @Output() closed = new EventEmitter<void>();

  @ViewChild('dialog', { static: true }) dialogRef!: ElementRef<HTMLElement>;

  step: PurchaseStep = 'details';
  paying = false;
  reference = '';
  submitError = '';

  readonly mobilePattern = '^(\\+?88)?01[3-9]\\d{8}$';
  readonly countries = ['Bangladesh'];
  readonly payMethods: Array<{ key: PayMethod; label: string; icon: string }> = [
    { key: 'bkash', label: 'bKash', icon: 'bi-phone' },
    { key: 'nagad', label: 'Nagad', icon: 'bi-phone' },
    { key: 'card', label: 'Card', icon: 'bi-credit-card' },
  ];

  form = {
    name: '',
    mobile: '',
    addressLine: '',
    houseNo: '',
    roadNo: '',
    blockNo: '',
    districtNo: null as number | null,
    thanaNo: null as number | null,
    country: 'Bangladesh',
    breakfast: 'Vegetarian' as 'Vegetarian' | 'Non-vegetarian',
    giftFrom: '',
    giftMessage: '',
    payMethod: 'bkash' as PayMethod,
  };

  districts: LocationOption[] = [];
  thanas: LocationOption[] = [];
  loadingDistricts = false;
  loadingThanas = false;
  locationError = '';

  private subs = new Subscription();
  private thanaSub?: Subscription;
  private previousFocus: HTMLElement | null = null;

  constructor(
    private packageService: HealthPackageService,
    private patientAuth: PatientAuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    setTimeout(() => this.dialogRef.nativeElement.querySelector<HTMLElement>('input')?.focus());
    this.loadDistricts();

    // Prefill from the signed-in patient; they can still change it (e.g. booking for a family member).
    // A gift is for someone else, so only the sender's name is prefilled.
    const patient = this.patientAuth.patient;
    if (patient && this.gift) {
      this.form.giftFrom = patient.fullName ?? '';
    } else if (patient) {
      this.form.name = patient.fullName ?? '';
      this.form.mobile = patient.phone ?? '';
      this.form.addressLine = patient.address ?? '';
    }
  }

  ngOnDestroy(): void {
    document.body.style.overflow = '';
    this.subs.unsubscribe();
    this.thanaSub?.unsubscribe();
    this.previousFocus?.focus?.();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (!this.paying) this.close();
  }

  close(): void {
    this.closed.emit();
  }

  loadDistricts(): void {
    this.loadingDistricts = true;
    this.locationError = '';
    this.subs.add(
      this.packageService.getDistricts().subscribe({
        next: (list) => {
          this.districts = list;
          this.loadingDistricts = false;
        },
        error: () => {
          this.loadingDistricts = false;
          this.locationError = 'Could not load districts. Please try again.';
        },
      })
    );
  }

  onDistrictChange(districtNo: number | null): void {
    this.form.districtNo = districtNo;
    this.form.thanaNo = null;
    this.thanas = [];
    this.thanaSub?.unsubscribe();
    if (districtNo == null) return;

    this.loadingThanas = true;
    this.locationError = '';
    this.thanaSub = this.packageService.getThanas(districtNo).subscribe({
      next: (list) => {
        this.thanas = list;
        this.loadingThanas = false;
      },
      error: () => {
        this.loadingThanas = false;
        this.locationError = 'Could not load thanas for this district. Please try again.';
      },
    });
  }

  get selectedDistrict(): string {
    return this.districts.find((d) => d.id === this.form.districtNo)?.name ?? '';
  }

  get selectedThana(): string {
    return this.thanas.find((t) => t.id === this.form.thanaNo)?.name ?? '';
  }

  goToPayment(valid: boolean | null): void {
    if (!valid || this.form.districtNo == null || this.form.thanaNo == null) return;
    this.step = 'payment';
  }

  /** Saves the booking to the signed-in patient's account. No payment is taken yet. */
  confirmBooking(): void {
    if (this.paying) return;
    this.paying = true;
    this.submitError = '';
    this.subs.add(
      this.patientAuth.createBooking({
        packageNo: this.packageNo,
        packageName: this.packageName,
        packagePrice: this.packagePrice,
        testCount: this.testCount || undefined,
        patientName: this.form.name.trim(),
        mobile: this.form.mobile.replace(/[\s-]/g, ''),
        addressLine: this.form.addressLine.trim(),
        houseNo: this.form.houseNo.trim(),
        roadNo: this.form.roadNo.trim(),
        blockNo: this.form.blockNo.trim(),
        districtNo: this.form.districtNo,
        districtName: this.selectedDistrict,
        thanaNo: this.form.thanaNo,
        thanaName: this.selectedThana,
        country: this.form.country,
        breakfast: this.form.breakfast,
        payMethod: this.form.payMethod,
        ...(this.gift ? {
          isGift: true,
          giftFrom: this.form.giftFrom.trim(),
          giftMessage: this.form.giftMessage.trim() || undefined,
        } : {}),
      }).subscribe({
        next: (booking) => {
          this.reference = booking.bookingRef;
          this.paying = false;
          this.step = 'done';
        },
        error: (e: PatientApiError) => {
          this.paying = false;
          if (e.status === 401) {
            this.close();
            this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url, reason: this.gift ? 'gift' : 'book' } });
            return;
          }
          const fieldMsg = e.fields ? Object.values(e.fields)[0] : '';
          this.submitError = fieldMsg || e.message;
        },
      })
    );
  }

  goToBookings(): void {
    this.close();
    this.router.navigate(['/patient/bookings']);
  }
}
