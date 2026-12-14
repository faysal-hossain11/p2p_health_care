import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CompanyInfoService } from '../../../services/companyInfo.service';
import { SweetToastService } from '../../../../admin-panel/_core/service/sweet-toast.service';

@Component({
  selector: 'app-career-details',
  templateUrl: './career-details.component.html',
  styleUrl: './career-details.component.css'
})
export class CareerDetailsComponent implements OnInit {
  job:any;
  loading = true;
  errorMsg: string | null = null;
  isApplicationModalOpen = false;
  isSubmittingApplication = false;
  applicationMessage = '';
  selectedResume: File | null = null;
  applicationForm = {
    fullName: '',
    email: '',
    phoneNumber: '',
    position: '',
    resumeFile: '',
    applicantMessage: ''
  };

  constructor(
    private activatedRoute:ActivatedRoute,
    private companyInfoService:CompanyInfoService,
    private toastr: SweetToastService,
  ) { }

  ngOnInit(): void {
    // this.getSpecificJob();
    this.getCareerBySlug();
  }

  getSpecificJob(){
    this.activatedRoute.params.subscribe(params => {
      const slug = params['slug'];
      this.companyInfoService.getSpecificJob(slug).subscribe(
        (obj) => {
          this.job = obj;
          // console.log("this.job ", this.job )
        }
      )
    })
  }

  // getSpecificJob(){
  //   this.activatedRoute.params.subscribe(params => {
  //     const product_id = Number(params['id']);
  //     this.companyInfoService.getSpecificJob(product_id).subscribe(
  //       (obj) => {
  //         this.job = obj;
  //       }
  //     )
  //   })
  // }

  getCareerBySlug() {
    const slug = String(this.activatedRoute.snapshot.params['slug']);

    this.companyInfoService.getSpecificJob(slug).subscribe((res: any) => {
      if (res) {
        this.job = res;
      }
    })
  }

  openApplicationModal() {
    this.applicationForm.position = this.job?.careerTitle || '';
    this.applicationMessage = '';
    this.isApplicationModalOpen = true;
  }

  closeApplicationModal() {
    this.isApplicationModalOpen = false;
  }

  onResumeSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    this.selectedResume = input.files?.[0] || null;
    this.applicationForm.resumeFile = this.selectedResume?.name || '';
  }

  onSubmit(event: Event) {
    event.preventDefault();
    if (!/^\d{11}$/.test(this.applicationForm.phoneNumber)) {
      this.toastr.error('Phone Number must contain exactly 11 digits.');
      return;
    }
    this.isSubmittingApplication = true;
    this.applicationMessage = '';

    const formData = new FormData();
    formData.append('fullName', this.applicationForm.fullName.trim());
    formData.append('email', this.applicationForm.email.trim());
    formData.append('phoneNumber', this.applicationForm.phoneNumber);
    formData.append('position', this.applicationForm.position);
    formData.append('applicantMessage', this.applicationForm.applicantMessage.trim());
    if (this.selectedResume) {
      formData.append('resumeFile', this.selectedResume, this.selectedResume.name);
    }

    this.companyInfoService.createJobApplication(formData).subscribe({
      next: (response: any) => {
        this.isSubmittingApplication = false;
        if (response?.info?.success === false) {
          this.toastr.error('Failed to submit application. Please try again.');
          this.applicationMessage = 'Unable to submit your application.';
          return;
        }
        this.toastr.success('Application submitted successfully.');
        this.closeApplicationModal();
        this.applicationMessage = 'Your application has been submitted successfully.';
        this.selectedResume = null;
        this.applicationForm = {
          fullName: '',
          email: '',
          phoneNumber: '',
          position: this.job?.careerTitle || '',
          resumeFile: '',
          applicantMessage: ''
        };
      },
      error: () => {
        this.isSubmittingApplication = false;
        this.toastr.error('Failed to submit application. Please try again.');
        this.applicationMessage = 'Unable to submit your application.';
      }
    });
  }

  getCareerDetails() {
    this.activatedRoute.params.subscribe(params => {
      const id = Number(params['id']); // URL থেকে ID নিলাম
      this.loading = true;

      // সব ক্যারিয়ার লিস্ট কল করা হচ্ছে
      this.companyInfoService.getCareerList().subscribe({
        next: (res: any) => {
          if (res && res.data && res.data.rows) {
            const allCareers = res.data.rows;

            // ঐ লিস্ট থেকে নির্দিষ্ট জবে ডাটা খুঁজে বের করা
            this.job = allCareers.find((c: any) => c.id === id);

          }
          this.loading = false;
        },
        error: (err) => {
          this.errorMsg = "Failed to load jobs.";
          this.loading = false;
        }
      });
    });
  }

}


