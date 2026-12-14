import { Component } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { CustomizeCookieService } from '../../../service/customize-cookie.service';

@Component({
  selector: 'app-appointment',
  templateUrl: './appointment.component.html',
  styleUrl: './appointment.component.css'
})
export class AppointmentComponent {
  apiUrl = `${environment.baseUrl}${environment.onlineAppointmentApiUrl}/create`;
  loading = false;
  message = '';

  // Minimal payload matching ib-resource-server/controllers/onlineAppointmentController.create
  form: any = {
    appointId: undefined,
    patientName: '',
    gender: '',
    age: '',
    dob: undefined,
    approxVisitDateTime: '',
    appointAgeYear: undefined,
    appointAgeMonth: undefined,
    appointAgeDay: undefined,
    email: '',
    phone: '',
    mobile: '',
    address: '',
    doctorName: '',
    doctorNo: '',
    department: '',
    appointTime: '',
    shift: '',
    scheduleNo: '',
    appointVisitTime: ''
  };

  constructor(
    private http: HttpClient,
    private cookie: CustomizeCookieService
  ) {}

  submitAppointment(): void {
    this.loading = true;
    this.message = '';

    const accessToken = this.cookie.get('accessToken');

    const headers: HttpHeaders = accessToken
      ? new HttpHeaders({ Authorization: `Bearer ${accessToken}` })
      : new HttpHeaders();

    // Ensure dates are sent in a backend-compatible format
    const payload = {
      ...this.form,
      approxVisitDateTime: this.form.approxVisitDateTime || undefined,
      dob: this.form.dob || undefined,
      appointAgeYear: this.form.appointAgeYear || undefined,
      appointAgeMonth: this.form.appointAgeMonth || undefined,
      appointAgeDay: this.form.appointAgeDay || undefined
    };

    this.http.post<any>(this.apiUrl, payload, { headers }).subscribe({
      next: (res) => {
        this.loading = false;
        this.message = res?.message || (res?.success === false ? res?.message : 'Appointment request submitted.');
      },
      error: (err) => {
        this.loading = false;
        this.message =
          err?.error?.message ||
          err?.error?.error_description ||
          err?.message ||
          'Failed to submit appointment.';
      }
    });
  }
}
