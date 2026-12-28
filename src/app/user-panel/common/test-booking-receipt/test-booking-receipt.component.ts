import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { SweetToastService } from '../../../admin-panel/_core/service/sweet-toast.service';

interface ReceiptTest {
  itemName: string;
  salesPrice: number;
}

@Component({
  selector: 'app-test-booking-receipt',
  templateUrl: './test-booking-receipt.component.html',
  styleUrl: './test-booking-receipt.component.css',
})
export class TestBookingReceiptComponent {
  reference = '';
  tests: ReceiptTest[] = [];
  bookingDate = '';
  bookingTime = '';
  totalPrice = 0;

  constructor(
    private bsModalRef: BsModalRef,
    private router: Router,
    private toastr: SweetToastService,
  ) {}

  copyReference(): void {
    if (!this.reference) {
      return;
    }

    if (!navigator.clipboard?.writeText) {
      this.toastr.error('Copying is not supported in this browser.');
      return;
    }

    navigator.clipboard.writeText(this.reference).then(
      () => this.toastr.success('Booking reference copied.'),
      () => this.toastr.error('Could not copy the booking reference.'),
    );
  }

  goToDashboard(): void {
    this.bsModalRef.hide();
    this.router.navigate(['/patient/dashboard']);
  }

  goToHome(): void {
    this.bsModalRef.hide();
    this.router.navigate(['/home']);
  }
}
