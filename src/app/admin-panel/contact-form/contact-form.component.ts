import { Component, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from '../../service/auth.service';
import { ContactFormService } from '../_core/service/contact-form.service';

@Component({
  selector: 'app-contact-form',
  templateUrl: './contact-form.component.html',
  styleUrl: './contact-form.component.css'
})
export class ContactFormComponent implements OnInit, OnDestroy {
  contactTable: any;
  contactTableObj: any;
  accessToken: any;

  constructor(
    private contactFormService: ContactFormService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.accessToken = this.authService.getAccessToken();
    this.loadContactTable();
  }

  ngOnDestroy(): void {
    if (this.contactTableObj) {
      this.contactTableObj.destroy();
    }
  }

  loadContactTable(): void {
    const escapeHtml = (value: any) => $('<div>').text(value == null ? '' : String(value)).html();
    ($.fn as any).dataTable.ext.errMode = 'none';
    this.contactTable = $('#contactFormTable');
    this.contactTableObj = this.contactTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      order: [[1, 'desc']],
      ajax: {
        url: this.contactFormService.getDataTableUrl(),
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
        { title: 'No.', data: 'id', width: '60px' },
        {
          title: 'Submitted',
          data: 'createdAt',
          width: '160px',
          render: (value: any) => value ? escapeHtml(new Date(value).toLocaleString()) : '-'
        },
        { title: 'Name', data: 'userName', render: (value: any) => escapeHtml(value || '-') },
        {
          title: 'Email',
          data: 'userEmail',
          render: (value: any) => value
            ? `<a href="mailto:${escapeHtml(value)}">${escapeHtml(value)}</a>`
            : '-'
        },
        {
          title: 'Phone',
          data: 'userPhone',
          render: (value: any) => value
            ? `<a href="tel:${escapeHtml(value)}">${escapeHtml(value)}</a>`
            : '-'
        },
        {
          title: 'Message',
          data: 'userMessage',
          className: 'contact-message-cell',
          render: (value: any) => escapeHtml(value || '-')
        }
      ],
      responsive: true,
      autoWidth: false
    });
  }
}
