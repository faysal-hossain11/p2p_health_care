import { Component } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { CompanyInfoService } from '../../../services/companyInfo.service';

@Component({
  selector: 'app-corporate-enrollment-form',
  templateUrl: './corporate-enrollment-form.component.html',
  styleUrl: './corporate-enrollment-form.component.css'
})
export class CorporateEnrollmentFormComponent {
  submitting = false;

  constructor(
    private companyInfoService: CompanyInfoService,
    private toastr: ToastrService
  ) { }
  
  formData = {
    // Organization Details
    orgName: '',
    orgType: '',
    address: '',
    
    // Contact
    contactPerson: '',
    mobile: '',
    email: '',
    
    // Staff Details
    totalStaff: '',
    maleStaff: null as number | null,
    femaleStaff: null as number | null,
    avgAge: '',
    
    // Needs
    testsNeeded: '',
    preferredDate: '',
    heardAboutUs: '',
    anythingElse: '',
    
    // Meeting
    meetingDate: '',
    convenientTime: '',
    meetingType: ''
  };

  onSubmit() {
    if (this.submitting) return;

    this.submitting = true;
    this.companyInfoService.submitCorporateEnrollment({
      organizationName: this.formData.orgName.trim(),
      organizationType: this.formData.orgType || null,
      address: this.formData.address.trim() || null,
      contactPerson: this.formData.contactPerson.trim(),
      mobileNumber: this.formData.mobile.trim(),
      email: this.formData.email.trim() || null,
      totalStaff: this.formData.totalStaff || null,
      maleStaffCount: this.formData.maleStaff === null ? null : Number(this.formData.maleStaff),
      femaleStaffCount: this.formData.femaleStaff === null ? null : Number(this.formData.femaleStaff),
      averageAgeStaff: this.formData.avgAge || null,
      neededTests: this.formData.testsNeeded.trim() || null,
      preferredDate: this.formData.preferredDate || null,
      howDidYouHear: this.formData.heardAboutUs || null,
      anythingElse: this.formData.anythingElse.trim() || null,
      meetingDate: this.formData.meetingDate || null,
      convenientTime: this.formData.convenientTime || null,
      meetingType: this.formData.meetingType || null
    }).pipe(
      finalize(() => this.submitting = false)
    ).subscribe({
      next: (response: any) => {
        if (!response?.info?.success) {
          this.toastr.error(response?.info?.message || 'Could not submit the enrollment. Please try again.');
          return;
        }

        this.toastr.success('Your enrollment has been submitted. Our team will contact you soon.');
        this.formData = {
          orgName: '',
          orgType: '',
          address: '',
          contactPerson: '',
          mobile: '',
          email: '',
          totalStaff: '',
          maleStaff: null,
          femaleStaff: null,
          avgAge: '',
          testsNeeded: '',
          preferredDate: '',
          heardAboutUs: '',
          anythingElse: '',
          meetingDate: '',
          convenientTime: '',
          meetingType: ''
        };
      },
      error: (error) => {
        this.toastr.error(error?.error?.info?.message || 'Could not submit the enrollment. Please try again.');
      }
    });
  }
}