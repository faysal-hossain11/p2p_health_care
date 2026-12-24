import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { PatientApiError, PatientAuthService } from '../../services/patient-auth.service';

const DEFAULT_RETURN_URL = '/patient/dashboard';

/** Only allow returning to a page on this site (blocks "//evil.com" and absolute URLs). */
export function safeReturnUrl(url: string | null | undefined): string {
  return url && url.startsWith('/') && !url.startsWith('//') && !url.startsWith('/\\') ? url : DEFAULT_RETURN_URL;
}

@Component({
  selector: 'app-patient-login',
  templateUrl: './patient-login.component.html',
  styleUrl: '../register/register.component.css'
})
export class PatientLoginComponent implements OnInit {
  form: FormGroup;
  isPasswordVisible = false;
  isLoading = false;
  errorMessage = '';
  infoMessage = '';
  returnUrl = DEFAULT_RETURN_URL;
  private submitAttempt = false;

  constructor(
    private fb: FormBuilder,
    private patientAuth: PatientAuthService,
    private route: ActivatedRoute,
    private router: Router,
    private toastr: ToastrService,
  ) {
    this.form = this.fb.group({
      identifier: ['', [Validators.required, Validators.maxLength(150)]],
      password: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    this.returnUrl = safeReturnUrl(params.get('returnUrl'));
    if (params.get('reason') === 'book') {
      this.infoMessage = 'Please sign in or create an account to book this package.';
    } else if (params.get('reason') === 'gift') {
      this.infoMessage = 'Please sign in or create an account to gift this package.';
    }
    if (this.patientAuth.isLoggedIn) {
      this.router.navigateByUrl(this.returnUrl);
    }
  }

  isFieldInvalid(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.touched || this.submitAttempt);
  }

  togglePw(): void {
    this.isPasswordVisible = !this.isPasswordVisible;
  }

  onSubmit(): void {
    this.submitAttempt = true;
    this.errorMessage = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { identifier, password } = this.form.value;
    this.isLoading = true;
    this.patientAuth.login(identifier.trim(), password).subscribe({
      next: (patient) => {
        this.isLoading = false;
        this.toastr.success(`Welcome back, ${patient.fullName}!`);
        this.router.navigateByUrl(this.returnUrl);
      },
      error: (err: PatientApiError) => {
        this.isLoading = false;
        this.errorMessage = err.message;
      },
    });
  }
}
