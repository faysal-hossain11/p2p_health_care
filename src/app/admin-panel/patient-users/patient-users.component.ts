import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../service/auth.service';
import { PatientUserService } from '../_core/service/patient-user.service';

@Component({
  selector: 'app-patient-users',
  templateUrl: './patient-users.component.html'
})
export class PatientUsersComponent implements OnInit {
  totalPatients: number | null = null;
  loadError = false;

  constructor(
    private patientUserService: PatientUserService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.loadTable();
  }

  private loadTable(): void {
    const escapeHtml = (value: any) => $('<div>').text(value == null ? '' : String(value)).html();
    const renderText = (value: any) => escapeHtml(value || '-');
    const renderDate = (value: any) => value ? escapeHtml(new Date(value).toLocaleString()) : '-';
    ($.fn as any).dataTable.ext.errMode = 'none';

    ($('#patientUsersTable') as any).DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      order: [[8, 'desc']],
      ajax: {
        url: this.patientUserService.getListUrl(),
        type: 'GET',
        beforeSend: (xhr: any) => {
          xhr.setRequestHeader('x-access-token', this.authService.getAccessToken());
        },
        dataSrc: (response: any) => {
          this.loadError = false;
          response.draw = response.obj?.draw;
          response.recordsTotal = response.obj?.recordsTotal ?? 0;
          response.recordsFiltered = response.obj?.recordsFiltered ?? 0;
          this.totalPatients = response.recordsTotal;
          return response.obj?.data ?? [];
        },
        error: () => {
          this.loadError = true;
          $('#patientUsersTable_processing').hide();
        }
      },
      columns: [
        { title: 'ID', data: 'id', width: '60px' },
        { title: 'Name', data: 'fullName', render: renderText },
        { title: 'Mobile', data: 'phone', render: renderText },
        { title: 'Email', data: 'email', render: renderText },
        { title: 'Gender', data: 'gender', render: renderText },
        { title: 'District', data: 'district', render: renderText },
        {
          title: 'Status', data: 'isActive',
          render: (value: any) => value
            ? '<span class="badge bg-success">Active</span>'
            : '<span class="badge bg-secondary">Inactive</span>'
        },
        { title: 'Last login', data: 'lastLoginAt', render: renderDate },
        { title: 'Registered', data: 'createdAt', render: renderDate }
      ],
      responsive: true,
      autoWidth: false
    });
  }
}
