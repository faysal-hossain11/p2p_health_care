import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AuthService } from '../../service/auth.service';
import { SweetToastService } from '../_core/service/sweet-toast.service';
import { JobApplicationsService } from '../_core/service/job-applications.service';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';

interface JobApplication {
  id: number;
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  position?: string;
  resumeFile?: string;
  applicantMessage?: string;
  createdAt?: string;
}

@Component({
  selector: 'app-job-applications',
  templateUrl: './job-applications.component.html',
  styleUrls: ['./job-applications.component.css']
})
export class JobApplicationsComponent implements OnInit, OnDestroy {
  private table: any;
  private applicationModalRef: BsModalRef | undefined;
  private applicationDetailsModalRef: BsModalRef | undefined;
  @ViewChild('applicationDetailsModal') private applicationDetailsModal!: TemplateRef<any>;
  selectedApplication: JobApplication | null = null;
  accessToken: any;

  constructor(
    private authService: AuthService,
    private applicationsService: JobApplicationsService,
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
    this.table = ($('#jobApplicationsTable') as any).DataTable({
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
            that.toastr.error(response?.error?.message || response?.message || 'Unable to load job applications.');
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
            || 'Unable to load job applications.';
          that.toastr.error(message);
        }
      },
      order: [[0, 'desc']],
      columns: [
        { 
          title: 'ID', 
          data: 'id', 
          width: '70px' 
        },
        { 
          title: 'Full Name', 
          data: 'fullName' 
        },
        { 
          title: 'Email', 
          data: 'email', 
          defaultContent: '-'
        },
        {
          title: 'Resume',
          data: 'resumeFile',
          render: (data: any) => data
            ? `<a class="resume-action" href="${that.applicationsService.getResumeUrl(data)}" target="_blank" rel="noopener noreferrer" title="View or download resume"><i class="fa-solid fa-file-arrow-down"></i> View</a>`
            : '-'
        }, 
        { 
          title: 'Phone', 
          data: 'phoneNumber', 
          defaultContent: '-' 
        },
        { 
          title: 'Position', 
          data: 'position', 
          defaultContent: '-' 
        },
        {
          title: 'Applied On',
          data: 'createdAt',
          render: (data: any) => data ? new Date(data).toLocaleDateString() : '-'
        },
        {
          title: 'Action',
          data: 'position',
          orderable: false,
          searchable: false,
          render: () =>
            `<div class="application-actions">
              <button type="button" class="btn btn-sm btn-outline-primary js-view-application" aria-label="View application details" title="View details">
                <i class="fa-solid fa-eye" aria-hidden="true"></i>
              </button>
              <button type="button" class="btn btn-sm btn-outline-danger js-delete-application" aria-label="Delete application" title="Delete">
                <i class="fa-solid fa-trash" aria-hidden="true"></i>
              </button>
            </div>`
        }
      ]
    });

    $('#jobApplicationsTable').on('click', '.js-view-application', function (event: any) {
      const application = that.table.row($(event.currentTarget).closest('tr')).data();
      that.viewApplication(application);
    });

    $('#jobApplicationsTable').on('click', '.js-delete-application', function (event: any) {
      const application = that.table.row($(event.currentTarget).closest('tr')).data();
      that.deleteApplication(application);
    });
  }

  viewApplication(application: JobApplication): void {
    this.selectedApplication = application;
    this.applicationDetailsModalRef = this.modalService.show(this.applicationDetailsModal, {
      class: 'modal-lg',
      ariaLabelledBy: 'applicationDetailsTitle'
    });
  }

  getResumeUrl(fileName: string): string {
    return this.applicationsService.getResumeUrl(fileName);
  }

  deleteApplication(application: JobApplication): void {
    if (!application) {
      this.toastr.warning('Please select a job application');
      return;
    }

    const initialState = {
      title: 'Do you want to delete',
    };

    this.applicationModalRef = this.modalService.show(ConfirmationDialogComponent, {
      initialState,
      class: 'modal-md',
    });

    this.applicationModalRef.content.onClose.subscribe((confirmed: any) => {
      if (!confirmed) {
        return;
      }

      this.applicationsService.delete(application.id).subscribe({
        next: (response: any) => {
          if (response?.info?.success) {
            this.toastr.success(response.info.message || 'Job application deleted successfully');
            this.table.ajax.reload(null, false);
          } else {
            this.toastr.error('Unable to delete job application');
          }
        },
        error: () => this.toastr.error('Unable to delete job application')
      });
    });
  }

  closeApplicationDetails(): void {
    this.applicationDetailsModalRef?.hide();
    this.selectedApplication = null;
  }

  ngOnDestroy(): void {
    $('#jobApplicationsTable').off('click', '.js-view-application');
    $('#jobApplicationsTable').off('click', '.js-delete-application');
    this.applicationDetailsModalRef?.hide();
    if (this.table) {
      this.table.destroy();
    }
  }
}
