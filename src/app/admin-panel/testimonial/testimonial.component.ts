import { Component, OnInit } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { SweetToastService } from '../_core/service/sweet-toast.service';
import { AuthService } from '../../service/auth.service';
import { AddTestimonialComponent } from './add-testimonial/add-testimonial.component';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { TestimonialService } from '../_core/service/testimonial.service';

@Component({
  selector: 'app-testimonial',
  templateUrl: './testimonial.component.html',
  styleUrl: './testimonial.component.css'
})
export class TestimonialComponent implements OnInit {

  testimonialTable: any;
  testimonialTableObj: any;
  dataParam: any = {};
  testimonialModalRef: BsModalRef | undefined;
  accessToken: any;
  selectedTestimonial: any;
  testimonialObject: any;

  constructor(
    private toastr: SweetToastService,
    private modalService: BsModalService,
    private testimonialService: TestimonialService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.accessToken = this.authService.getAccessToken();
    this.testimonialTableGrid();
  }

  testimonialTableGrid() {
    let that = this;
    const escapeHtml = (value: any) => $('<div>').text(value == null ? '' : String(value)).html();
    ($.fn as any).dataTable.ext.errMode = 'none';
    this.testimonialTable = $('#testimonialTable');
    this.testimonialTableObj = this.testimonialTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: {
        url: this.testimonialService.getDataTableUrl(),
        type: 'GET',
        data: function (sendData: any) {
        },
        beforeSend: function (xhr: any) {
          xhr.setRequestHeader('x-access-token', that.accessToken);
          xhr.setRequestHeader('Content-Type', "application/json");
        },
        dataSrc: function (response: any) {
          if (response && response.obj) {
            response.draw = response.obj.draw;
            response.recordsTotal = response.obj.recordsTotal;
            response.recordsFiltered = response.obj.recordsFiltered;
            return response.obj.data;
          } else {
            return response.data || [];
          }
        },
        error: function (xhr: any, error: any, thrown: any) {
          // console.log('DataTable Error:', xhr.responseText);
        }
      },
      'order': [[1, 'asc']],
      columns: [
        {
          width: '70px',
          title: 'SL',
          data: 'id',
          className: "text-center",
          visible: true
        },
        {
          width: '250px',
          title: 'Name',
          data: 'testimonialName',
          visible: true,
          render: (data: any) => escapeHtml(data)
        },
        {
          width: '150px',
          title: 'Phone',
          data: 'phone',
          render: (data: any) => escapeHtml(data)
        },
        {
          title: 'Description',
          data: 'desctiption',
          render: function (data: any) {
            if (!data) return '';

            const safeDescription = escapeHtml(data);
            return `
              <div class="desc-container">
                <div class="description-content" style="max-height: 60px; overflow: hidden;">
                  ${safeDescription}
                </div>
                <button class="btn btn-link read-more-btn" style="padding: 0;">Read more..</button>
              </div>`;
          }
        },
        {
          width: '140px',
          title: 'Rating',
          data: 'reviewCount',
          className: "text-center",
          visible: true
        },
      ],
      responsive: true,
      select: true,
      autoWidth: true,
      rowCallback: (row: Node, data: any[] | Object) => {
        $('td', row).bind('click', () => {
          that.selecDataRow(data);
        });
        return row;
      }
    });

    this.testimonialTable.on('click', '.read-more-btn', (event: JQuery.ClickEvent) => {
      event.stopPropagation();
      const button = $(event.currentTarget);
      const content = button.siblings('.description-content');
      const expanded = button.data('expanded') === true;
      content.css('max-height', expanded ? '60px' : 'none');
      button.text(expanded ? 'Read more..' : 'Read less').data('expanded', !expanded);
    });
  }

  selecDataRow(getVal: any) {
    this.selectedTestimonial = getVal;
    this.findTestimonialById();
  }

  findTestimonialById() {
    const reqObj = { id: this.selectedTestimonial.id };
    this.testimonialService.findById(reqObj).subscribe(
      (res: any) => {
        this.testimonialObject = res.data ? res.data : {};
      }
    )
  }

  selectLookType(token: any) {

  }

  addTestimonialModal(): void {
    const initialState = {
      selectedTestimonial: null,
      token: 'A'
    };
    this.testimonialModalRef = this.modalService.show(AddTestimonialComponent, { class: 'modal-lg', initialState });
    this.testimonialModalRef.content?.onClose?.subscribe(
      (res: any) => {
        if (res) {
          this.testimonialTableObj.draw();
        }
      }
    )
  }

  editTestimonialModal(): void {

    if (!this.selectedTestimonial) {
      this.toastr.warning('Please select a Testimonial');
      return;
    }

    const initialState = {
      selectedTestimonial: this.testimonialObject,
      token: 'E'
    };
    this.testimonialModalRef = this.modalService.show(AddTestimonialComponent, { class: 'modal-lg', initialState });
    this.testimonialModalRef.content?.onClose?.subscribe(
      (res: any) => {
        if (res) {
          this.testimonialTableObj.draw();
        }
      }
    )
  }


  deleteTestimonial() {

    const initialState = {
      title: 'Do you want to delete?'
    };

    if (!this.testimonialObject) {
      this.toastr.warning('Please select a Item');
      return;
    }

    if (this.testimonialObject) {

      this.testimonialModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, class: 'modal-md' });

      this.testimonialModalRef.content?.onClose?.subscribe((res: any) => {
        if (res) {
          this.testimonialService.delete(this.testimonialObject.id).subscribe(
            {
              next: (res: any) => {

                if (res.info.success) {
                  this.toastr.success(res.info.message);
                  this.testimonialTableObj.draw();
                  this.testimonialObject = null;
                  this.selectedTestimonial = null;
                } else {
                  this.toastr.error("response was not successful", res);
                }
              }, error: (error: any) => {
                this.toastr.error(error.message);
              }

            }
          );

        }
      })

    }
  }
}
