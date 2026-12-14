import { Component } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { CompanyInfoService } from '../../services/companyInfo.service';

@Component({
  standalone: false,
  selector: 'app-feedback',
  templateUrl: './feedback.component.html',
  styleUrl: './feedback.component.css'
})
export class FeedbackComponent {
  submitting = false;

  constructor(
    private companyInfoService: CompanyInfoService,
    private toastr: ToastrService
  ) { }

  // Form model fields can be bound here
  feedbackData = {
    topic: 'Service feedback',
    service: '',
    overallExperience: 0,
    staffBehaviour: 0,
    timeliness: 0,
    cleanliness: 0,
    recommend: '',
    comments: '',
    name: '',
    phone: ''
  };

  // Helper method to set rating dynamically
  setRating(category: keyof typeof this.feedbackData, rating: number) {
    (this.feedbackData[category] as number) = rating;
  }

  onSubmit() {
    if (this.submitting) return;

    if (!this.feedbackData.service) {
      this.toastr.warning('Please select the service you used.');
      return;
    }

    if (this.feedbackData.overallExperience < 1 || this.feedbackData.overallExperience > 5) {
      this.toastr.warning('Please rate your overall experience.');
      return;
    }

    this.submitting = true;
    this.companyInfoService.submitPatientFeedback({
      feedbackType: this.feedbackData.topic,
      serviceUsed: this.feedbackData.service || null,
      overallExperienceRating: this.feedbackData.overallExperience,
      staffBehaviourRating: this.feedbackData.staffBehaviour || null,
      serviceTimelinessRating: this.feedbackData.timeliness || null,
      cleanlinessRating: this.feedbackData.cleanliness || null,
      wouldRecommend: this.feedbackData.recommend || null,
      suggestions: this.feedbackData.comments.trim() || null,
      patientName: this.feedbackData.name.trim() || null,
      phoneNumber: this.feedbackData.phone.trim() || null
    }).pipe(
      finalize(() => this.submitting = false)
    ).subscribe({
      next: (response: any) => {
        if (!response?.info?.success) {
          this.toastr.error(response?.info?.message || 'Could not save your feedback. Please try again.');
          return;
        }

        this.toastr.success('Thank you. Your feedback has been submitted.');
        this.feedbackData = {
          topic: 'Service feedback',
          service: '',
          overallExperience: 0,
          staffBehaviour: 0,
          timeliness: 0,
          cleanliness: 0,
          recommend: '',
          comments: '',
          name: '',
          phone: ''
        };
      },
      error: (error) => {
        this.toastr.error(error?.error?.info?.message || 'Could not save your feedback. Please try again.');
      }
    });
  }
}