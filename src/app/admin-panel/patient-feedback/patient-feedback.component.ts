import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../service/auth.service';
import { PatientFeedbackService } from '../_core/service/patient-feedback.service';

@Component({
  selector: 'app-patient-feedback',
  templateUrl: './patient-feedback.component.html'
})
export class PatientFeedbackComponent implements OnInit {
  feedbackTable: any;
  feedbackTableObj: any;
  accessToken: any;

  constructor(
    private patientFeedbackService: PatientFeedbackService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.accessToken = this.authService.getAccessToken();
    this.loadFeedbackTable();
  }

  loadFeedbackTable(): void {
    const escapeHtml = (value: any) => $('<div>').text(value == null ? '' : String(value)).html();
    ($.fn as any).dataTable.ext.errMode = 'none';
    this.feedbackTable = $('#patientFeedbackTable');
    this.feedbackTableObj = this.feedbackTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      order: [[1, 'desc']],
      ajax: {
        url: this.patientFeedbackService.getDataTableUrl(),
        type: 'GET',
        beforeSend: (xhr: any) => {
          xhr.setRequestHeader('x-access-token', this.accessToken);
          xhr.setRequestHeader('Content-Type', 'application/json');
        },
        dataSrc: (response: any) => {
          if (response?.obj) {
            response.draw = response.obj.draw;
            response.recordsTotal = response.obj.recordsTotal;
            response.recordsFiltered = response.obj.recordsFiltered;
            return response.obj.data;
          }
          return response?.data || [];
        }
      },
      columns: [
        { title: 'No.', data: 'testimonialNo', width: '70px' },
        {
          title: 'Submitted',
          data: 'createdAt',
          render: (value: any) => value ? escapeHtml(new Date(value).toLocaleString()) : '-'
        },
        { title: 'Feedback type', data: 'feedbackType', render: (value: any) => escapeHtml(value) },
        { title: 'Service used', data: 'serviceUsed', render: (value: any) => escapeHtml(value || '-') },
        { title: 'Overall', data: 'overallExperienceRating', className: 'text-center', render: (value: any) => escapeHtml(value ?? '-') },
        { title: 'Staff', data: 'staffBehaviourRating', className: 'text-center', render: (value: any) => escapeHtml(value ?? '-') },
        { title: 'Timeliness', data: 'serviceTimelinessRating', className: 'text-center', render: (value: any) => escapeHtml(value ?? '-') },
        { title: 'Cleanliness', data: 'cleanlinessRating', className: 'text-center', render: (value: any) => escapeHtml(value ?? '-') },
        {
          title: 'Recommend',
          data: 'wouldRecommend',
          render: (value: any) => value === 1 || value === true ? 'Yes' : value === 0 || value === false ? 'No' : '-'
        },
        { title: 'Suggestions', data: 'suggestions', render: (value: any) => escapeHtml(value || '-') },
        { title: 'Patient', data: 'patientName', render: (value: any) => escapeHtml(value || '-') },
        { title: 'Phone', data: 'phoneNumber', render: (value: any) => escapeHtml(value || '-') }
      ],
      responsive: true,
      autoWidth: false
    });
  }
}
