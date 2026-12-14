import { Component } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';

@Component({
  selector: 'app-register-patient-list',
  templateUrl: './register-patient-list.component.html',
  styleUrl: './register-patient-list.component.css'
})
export class RegisterPatientListComponent {
  patients: any[] = [];
  onPatientSelected?: (patient: any) => void;

  constructor(public bsModalRef: BsModalRef) {}

  ngOnInit(): void {
    const initialState = this.patients as any;
    const records = initialState?.items || initialState?.patients || initialState?.data?.items || initialState?.data?.patients;

    if (Array.isArray(records)) {
      this.patients = records;
    }
  }

  getPatientName(patient: any): string {
    return patient?.patient_name || patient?.patientName || patient?.name
      || [patient?.first_name || patient?.firstName, patient?.last_name || patient?.lastName].filter(Boolean).join(' ')
      || 'Unknown patient';
  }

  getHospitalNumber(patient: any): string {
    return patient?.hospital_number || patient?.hospitalNumber || '-';
  }

  getMobileNumber(patient: any): string {
    return patient?.mobile || patient?.mobileNo || patient?.phone || '-';
  }

  getRegistrationNumber(patient: any): string | number {
    return patient?.regNo || patient?.registrationNumber || patient?.registration_no || patient?.id || '-';
  }

  patientLabel(patient: any): string {
    const name = this.getPatientName(patient);
    const mobile = this.getMobileNumber(patient);
    return [name, mobile].filter(Boolean).join(' - ') || 'Patient record';
  }

  selectPatient(patient: any): void {
    this.onPatientSelected?.(patient);
    this.bsModalRef.hide();
  }

}
