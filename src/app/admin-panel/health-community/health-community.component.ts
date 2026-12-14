import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../service/auth.service';
import { HealthCommunityService } from '../_core/service/health-community.service';

@Component({
  selector: 'app-health-community-admin',
  templateUrl: './health-community.component.html'
})
export class HealthCommunityAdminComponent implements OnInit {
  communityTable: any;
  communityTableObj: any;
  accessToken: any;
  startDate = '';
  endDate = '';
  dateFilterError = '';

  constructor(
    private healthCommunityService: HealthCommunityService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.accessToken = this.authService.getAccessToken();
    this.loadCommunityTable();
  }

  applyDateFilter(): void {
    if (this.startDate && this.endDate && this.startDate > this.endDate) {
      this.dateFilterError = 'Start date must be on or before end date.';
      return;
    }

    this.dateFilterError = '';
    this.communityTableObj?.ajax.reload();
  }

  clearDateFilter(): void {
    this.startDate = '';
    this.endDate = '';
    this.dateFilterError = '';
    this.communityTableObj?.ajax.reload();
  }

  private loadCommunityTable(): void {
    const escapeHtml = (value: any) => $('<div>').text(value == null ? '' : String(value)).html();
    ($.fn as any).dataTable.ext.errMode = 'none';
    this.communityTable = $('#healthCommunityTable');
    this.communityTableObj = this.communityTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      order: [[6, 'desc']],
      ajax: (request: any, callback: (response: any) => void) => {
        const order = request.order?.[0];
        const orderField = order ? request.columns?.[order.column]?.data : 'createdAt';
        this.healthCommunityService.getDataTable({
          draw: Number(request.draw) || 0,
          start: Number(request.start) || 0,
          length: Number(request.length) || 10,
          startDate: this.startDate,
          endDate: this.endDate,
          searchValue: request.search?.value || '',
          orderField: orderField || 'createdAt',
          orderDirection: order?.dir || 'desc'
        }, this.accessToken).subscribe({
          next: (response: any) => callback({
            draw: response.draw,
            recordsTotal: response.recordsTotal,
            recordsFiltered: response.recordsFiltered,
            data: response.data || []
          }),
          error: (error) => {
            this.dateFilterError = error?.error?.info?.message
              || error?.error?.message
              || 'Could not load health community submissions. Please refresh and try again.';
            callback({
              draw: Number(request.draw) || 0,
              recordsTotal: 0,
              recordsFiltered: 0,
              data: []
            });
          }
        });
      },
      columns: [
        { title: 'ID', data: 'id', width: '60px' },
        { title: 'Name', data: 'name', render: (value: any) => escapeHtml(value) },
        { title: 'Mobile number', data: 'mobileNumber', render: (value: any) => escapeHtml(value) },
        { title: 'Email', data: 'email', render: (value: any) => escapeHtml(value || '-') },
        { title: 'Suggested discussion topic', data: 'suggestedDiscussionTopic', render: (value: any) => escapeHtml(value || '-') },
        { title: 'Expert question', data: 'expertQuestion', render: (value: any) => escapeHtml(value || '-') },
        {
          title: 'Submitted date',
          data: 'createdAt',
          render: (value: any) => value ? escapeHtml(new Date(`${value}T00:00:00`).toLocaleDateString()) : '-'
        }
      ],
      responsive: true,
      autoWidth: false
    });
  }
}
