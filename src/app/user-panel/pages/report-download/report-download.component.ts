import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Subscription, interval, takeWhile } from 'rxjs';

@Component({
  selector: 'app-report-download',
  templateUrl: './report-download.component.html',
  styleUrl: './report-download.component.css'
})
export class ReportDownloadComponent implements OnInit, OnDestroy {
  step: number = 1; // 1: Phone Input, 2: OTP Input
  phoneForm!: FormGroup;
  otpForm!: FormGroup;
  
  timerValue: number = 60;
  isTimerActive: boolean = false;
  private timerSubscription?: Subscription;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    // Step 1 Form Initialization
    this.phoneForm = this.fb.group({
      phoneNumber: ['', [Validators.required, Validators.pattern(/^01\d{9}$/)]]
    });

    // Step 2 Form Initialization
    this.otpForm = this.fb.group({
      otpCode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });
  }

  // শুধুমাত্র সংখ্যা ইনপুট নেওয়ার জন্য (Regex Filter)
  validateNumberInput(event: any, field: 'phone' | 'otp'): void {
    const input = event.target.value.replace(/\D/g, '');
    if (field === 'phone') {
      this.phoneForm.get('phoneNumber')?.setValue(input, { emitEvent: false });
    } else {
      this.otpForm.get('otpCode')?.setValue(input, { emitEvent: false });
    }
  }

  // OTP পাঠানোর লজিক
  sendOtp(): void {
    if (this.phoneForm.valid) {
      this.step = 2;
      this.startCountdown();
    }
  }

  // OTP ভেরিফাই করার লজಿಕ
  verifyOtp(): void {
    if (this.otpForm.valid) {
      alert('OTP Verified Successfully!');
      // এখানে Step 3 বা ড্যাশবোর্ডের লজিক হ্যান্ডেল করুন
    }
  }

  // কাউন্টডাউন টাইমার স্টার্ট করা
  startCountdown(): void {
    this.timerValue = 60;
    this.isTimerActive = true;
    
    this.timerSubscription?.unsubscribe();
    this.timerSubscription = interval(1000)
      .pipe(takeWhile(() => this.timerValue > 0))
      .subscribe({
        next: () => this.timerValue--,
        complete: () => this.isTimerActive = false
      });
  }

  // পুনরায় OTP পাঠান
  resendOtp(): void {
    this.otpForm.reset();
    this.startCountdown();
  }

  // পূর্ববর্তী স্টেপে ফিরে যাওয়া
  goBack(): void {
    this.step = 1;
    this.timerSubscription?.unsubscribe();
    this.isTimerActive = false;
    this.otpForm.reset();
  }

  ngOnDestroy(): void {
    this.timerSubscription?.unsubscribe();
  }
}