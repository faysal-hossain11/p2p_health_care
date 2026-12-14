import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../service/auth.service';
import { CorporateEnrollmentService } from '../_core/service/corporate-enrollment.service';

@Component({
  selector: 'app-corporate-enrollment',
  templateUrl: './corporate-enrollment.component.html'
})
export class CorporateEnrollmentComponent implements OnInit {
  enrollmentTable: any;
  enrollmentTableObj: any;
  accessToken: any;

  constructor(
    private enrollmentService: CorporateEnrollmentService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.accessToken = this.authService.getAccessToken();
    this.loadEnrollmentTable();
  }

  loadEnrollmentTable(): void {
    const escapeHtml = (value: any) => $('<div>').text(value == null ? '' : String(value)).html();
    const renderDate = (value: any) => value ? escapeHtml(new Date(value).toLocaleDateString()) : '-';
    ($.fn as any).dataTable.ext.errMode = 'none';
    this.enrollmentTable = $('#corporateEnrollmentTable');
    this.enrollmentTableObj = this.enrollmentTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      order: [[18, 'desc']],
      ajax: {
        url: this.enrollmentService.getDataTableUrl(),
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
        { title: 'ID', data: 'id', width: '60px' },
        { title: 'Organization', data: 'organizationName', render: (value: any) => escapeHtml(value) },
        { title: 'Type', data: 'organizationType', render: (value: any) => escapeHtml(value || '-') },
        { title: 'Address', data: 'address', render: (value: any) => escapeHtml(value || '-') },
        { title: 'Contact person', data: 'contactPerson', render: (value: any) => escapeHtml(value || '-') },
        { title: 'Mobile', data: 'mobileNumber', render: (value: any) => escapeHtml(value) },
        { title: 'Email', data: 'email', render: (value: any) => escapeHtml(value || '-') },
        { title: 'Total staff', data: 'totalStaff', render: (value: any) => escapeHtml(value || '-') },
        { title: 'Male staff', data: 'maleStaffCount', render: (value: any) => escapeHtml(value ?? '-') },
        { title: 'Female staff', data: 'femaleStaffCount', render: (value: any) => escapeHtml(value ?? '-') },
        { title: 'Average age', data: 'averageAgeStaff', render: (value: any) => escapeHtml(value || '-') },
        { title: 'Needed tests', data: 'neededTests', render: (value: any) => escapeHtml(value || '-') },
        { title: 'Preferred date', data: 'preferredDate', render: renderDate },
        { title: 'Heard about us', data: 'howDidYouHear', render: (value: any) => escapeHtml(value || '-') },
        { title: 'Additional information', data: 'anythingElse', render: (value: any) => escapeHtml(value || '-') },
        { title: 'Meeting date', data: 'meetingDate', render: renderDate },
        { title: 'Convenient time', data: 'convenientTime', render: (value: any) => escapeHtml(value || '-') },
        { title: 'Meeting type', data: 'meetingType', render: (value: any) => escapeHtml(value || '-') },
        { title: 'Submitted', data: 'createdAt', render: (value: any) => value ? escapeHtml(new Date(value).toLocaleString()) : '-' }
      ],
      responsive: true,
      autoWidth: false
    });
  }
}
