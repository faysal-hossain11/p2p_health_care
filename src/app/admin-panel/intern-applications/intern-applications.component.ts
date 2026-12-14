import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AuthService } from '../../service/auth.service';
import { SweetToastService } from '../_core/service/sweet-toast.service';
import { InternApplicationsService } from '../_core/service/intern-applications.service';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';

interface InternApplication {
  id: number;
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  resumeFile?: string;
  applicantMessage?: string;
  instituteType?: string;
  instituteName?: string;
  departmentSubject?: string;
  currentYearSemester?: string;
  internshipDuration?: string;
  preferredStartDate?: string;
  areaOfInterest?: string;
  createdAt?: string;
}

@Component({
  selector: 'app-intern-applications',
  templateUrl: './intern-applications.component.html',
  styleUrls: ['./intern-applications.component.css']
})
export class InternApplicationsComponent implements OnInit, OnDestroy {
  private table: any;
  private confirmationModalRef: BsModalRef | undefined;
  private detailsModalRef: BsModalRef | undefined;
  @ViewChild('applicationDetailsModal') private applicationDetailsModal!: TemplateRef<any>;
  selectedApplication: InternApplication | null = null;
  accessToken: any;

  constructor(
    private authService: AuthService,
    private applicationsService: InternApplicationsService,
    private toastr: SweetToastService,
    private modalService: BsModalService
  ) { }

  ngOnInit(): void {
    this.accessToken = this.authService.getAccessToken();
    this.loadApplications();
  }

  loadApplications(): void {
    const that = this;
    ($.fn as any).dataTable.ext.errMode = 'none';
    this.table = ($('#internApplicationsTable') as any).DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: {
        url: this.applicationsService.getDataTableUrl(),
        type: 'GET',
        beforeSend: function (xhr: any) {
          xhr.setRequestHeader('x-access-token', that.accessToken);
          xhr.setRequestHeader('Content-Type', 'application/json');
        },
        dataSrc: function (response: any) {
          if (!response?.obj) {
            that.toastr.error(response?.error?.message || response?.message || 'Unable to load internship applications.');
            return [];
          }
          response.draw = response.obj.draw;
          response.recordsTotal = response.obj.recordsTotal;
          response.recordsFiltered = response.obj.recordsFiltered;
          return response.obj.data;
        },
        error: function (xhr: any) {
          const message = xhr?.responseJSON?.error?.message
            || xhr?.responseJSON?.message
            || 'Unable to load internship applications.';
          that.toastr.error(message);
        }
      },
      order: [[0, 'desc']],
      columns: [
        { title: 'ID', data: 'id', width: '70px' },
        { title: 'Full Name', data: 'fullName' },
        { title: 'Email', data: 'email', defaultContent: '-' },
        {
          title: 'Resume',
          data: 'resumeFile',
          render: (data: any) => data
            ? `<a class="resume-action" href="${that.applicationsService.getResumeUrl(data)}" target="_blank" rel="noopener noreferrer" title="View or download resume"><i class="fa-solid fa-file-arrow-down" aria-hidden="true"></i> View</a>`
            : '-'
        },
        { title: 'Phone', data: 'phoneNumber', defaultContent: '-' },
        { title: 'Area of Interest', data: 'areaOfInterest', defaultContent: '-' },
        {
          title: 'Applied On',
          data: 'createdAt',
          render: (data: any) => data ? new Date(data).toLocaleDateString() : '-'
        },
        {
          title: 'Action',
          data: 'id',
          orderable: false,
          searchable: false,
          render: () =>
            `<div class="application-actions">
              <button type="button" class="btn btn-sm btn-outline-primary js-view-intern-application" aria-label="View internship application details" title="View details">
                <i class="fa-solid fa-eye" aria-hidden="true"></i>
              </button>
              <button type="button" class="btn btn-sm btn-outline-danger js-delete-intern-application" aria-label="Delete internship application" title="Delete">
                <i class="fa-solid fa-trash" aria-hidden="true"></i>
              </button>
            </div>`
        }
      ]
    });

    $('#internApplicationsTable').on('click', '.js-view-intern-application', function (event: any) {
      const application = that.table.row($(event.currentTarget).closest('tr')).data();
      that.viewApplication(application);
    });
    $('#internApplicationsTable').on('click', '.js-delete-intern-application', function (event: any) {
      const application = that.table.row($(event.currentTarget).closest('tr')).data();
      that.deleteApplication(application);
    });
  }

  viewApplication(application: InternApplication): void {
    this.selectedApplication = application;
    this.detailsModalRef = this.modalService.show(this.applicationDetailsModal, {
      class: 'modal-lg',
      ariaLabelledBy: 'internApplicationDetailsTitle'
    });
  }

  getResumeUrl(fileName: string): string {
    return this.applicationsService.getResumeUrl(fileName);
  }

  deleteApplication(application: InternApplication): void {
    if (!application) {
      this.toastr.warning('Please select an internship application');
      return;
    }

    this.confirmationModalRef = this.modalService.show(ConfirmationDialogComponent, {
      initialState: { title: 'Do you want to delete' },
      class: 'modal-md'
    });

    this.confirmationModalRef.content.onClose.subscribe((confirmed: any) => {
      if (!confirmed) return;

      this.applicationsService.delete(application.id).subscribe({
        next: (response: any) => {
          if (response?.info?.success) {
            this.toastr.success(response.info.message || 'Internship application deleted successfully');
            this.table.ajax.reload(null, false);
          } else {
            this.toastr.error('Unable to delete internship application');
          }
        },
        error: () => this.toastr.error('Unable to delete internship application')
      });
    });
  }

  closeApplicationDetails(): void {
    this.detailsModalRef?.hide();
    this.selectedApplication = null;
  }

  ngOnDestroy(): void {
    $('#internApplicationsTable').off('click', '.js-view-intern-application');
    $('#internApplicationsTable').off('click', '.js-delete-intern-application');
    this.detailsModalRef?.hide();
    if (this.table) this.table.destroy();
  }
}
