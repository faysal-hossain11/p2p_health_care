import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-appointment-confirmation',
  templateUrl: './appointment-confirmation.component.html',
  styleUrl: './appointment-confirmation.component.css'
})
export class AppointmentConfirmationComponent implements OnInit, OnDestroy {
  appointmentObj: any = {};

  constructor(private router: Router) {}

  ngOnInit(): void {
    const stored = localStorage.getItem('appoientmentObj');

    if (stored) {
      try {
        this.appointmentObj = JSON.parse(stored);
        // console.log("appointmentObj: ", this.appointmentObj)
      } catch (error) {
        console.error('parse appointment obj error: ', error);
      }
    }
  }

  ngOnDestroy(): void {
    localStorage.removeItem('appoientmentObj');
  }

  slugify(name: string): string {
    return (name || '')
      .toLowerCase()
      .replace(/[&\/\\#, +()$~%.'":*?<>{}]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  tokenTaken() {
    const doctorNo = this.appointmentObj?.doctorNo || null;

    if (!doctorNo) {
      return;
    }

    const slug = this.slugify(this.appointmentObj?.doctorName || '');

    this.router.navigate(['/doctors', slug, { doctorNo }], {
      state: { autoOpenBooking: true },
    });
  }
}