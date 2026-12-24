import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { PatientApiError, PatientAuthService } from '../../services/patient-auth.service';
import { safeReturnUrl } from '../patient-login/patient-login.component';

/** Bangladeshi mobile: 01XXXXXXXXX, optionally prefixed with 88 / +88. */
export const BD_MOBILE_PATTERN = /^(\+?88)?01[3-9]\d{8}$/;

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent implements OnInit {
  form: FormGroup;
  isPasswordVisible = false;
  isLoading = false;
  errorMessage = '';
  serverErrors: Record<string, string> = {};
  returnUrl = '/patient/dashboard';
  private submitAttempt = false;

  constructor(
    private fb: FormBuilder,
    private patientAuth: PatientAuthService,
    private route: ActivatedRoute,
    private router: Router,
    private toastr: ToastrService,
  ) {
    this.form = this.fb.group({
      fullName: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.email, Validators.maxLength(150)]],
      phone: ['', [Validators.required, Validators.pattern(BD_MOBILE_PATTERN)]],
      password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(72)]]
    });
  }

  ngOnInit(): void {
    this.returnUrl = safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl'));
    if (this.patientAuth.isLoggedIn) {
      this.router.navigateByUrl(this.returnUrl);
    }
  }

  isFieldInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!this.serverErrors[field] || (!!control && control.invalid && (control.touched || this.submitAttempt));
  }

  togglePw(): void {
    this.isPasswordVisible = !this.isPasswordVisible;
  }

  onSubmit(): void {
    this.submitAttempt = true;
    this.errorMessage = '';
    this.serverErrors = {};
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { fullName, email, phone, password } = this.form.value;
    this.isLoading = true;
    this.patientAuth.register({
      fullName: fullName.trim(),
      email: (email || '').trim() || undefined,
      phone: phone.replace(/[\s-]/g, ''),
      password,
    }).subscribe({
      next: (patient) => {
        this.isLoading = false;
        this.toastr.success(`Welcome, ${patient.fullName}! Your account is ready.`);
        this.router.navigateByUrl(this.returnUrl);
      },
      error: (err: PatientApiError) => {
        this.isLoading = false;
        this.errorMessage = err.message;
        this.serverErrors = err.fields ?? {};
      },
    });
  }

  /** Clears a server-side message once the user edits that field. */
  clearServerError(field: string): void {
    if (this.serverErrors[field]) {
      const { [field]: _, ...rest } = this.serverErrors;
      this.serverErrors = rest;
    }
  }
}
