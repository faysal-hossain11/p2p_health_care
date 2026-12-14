import { Component } from '@angular/core';
import { CompanyInfoService } from '../../services/companyInfo.service';
import { ToastrService } from 'ngx-toastr';
import { ReviewPayload, TestimonialFormComponent } from './testimonial-form/testimonial-form.component';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-testimonials',
  templateUrl: './testimonials.component.html',
  styleUrl: './testimonials.component.css',
})
export class TestimonialsComponent {
  reviews: any;
  testimonialList: any;
  submitting = false;



  constructor(
    private companyInfoService: CompanyInfoService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.getReviewList();
    this.getTestimonialList();
  }

  getTestimonialList() {
    this.companyInfoService.getTestimonialList().subscribe((res: any) => {
      if (res) {
        const testimonialData = res?.data?.rows;
        this.testimonialList = testimonialData;
      }
    });
  }

  getReviewList() {
    this.companyInfoService.getReviewList().subscribe({
      next: (resp) => {
        this.reviews = resp ?? [];
      },
      error: (error) => {
        console.error('Failed to load reviews:', error);
      },
    });
  }

  onSubmit(payload: ReviewPayload, form: TestimonialFormComponent): void {
    if (this.submitting) return;
    this.submitting = true;

    this.companyInfoService.submitPatientTestimonial(payload)
      .pipe(finalize(() => (this.submitting = false)))
      .subscribe({
        next: (response: any) => {
          if (!response?.info?.success) {
            this.toastr.error(response?.info?.message || 'Could not submit your review. Please try again.');
            return;
          }

          this.toastr.success('Thank you! Your review has been submitted for approval.');
          form.reset();
        },
        error: (error) => {
          console.error('Failed to submit review:', error);
          this.toastr.error(error?.error?.info?.message || 'Could not submit your review. Please try again.');
        },
      });
  }
  
}
