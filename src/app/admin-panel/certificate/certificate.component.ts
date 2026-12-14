import { Component } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { SweetToastService } from '../_core/service/sweet-toast.service';
import { CareerService } from '../_core/service/career.service';
import { AuthService } from '../../service/auth.service';
import { AddCertificateComponent } from './add-certificate/add-certificate.component';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';

@Component({
  selector: 'app-certificate',
  templateUrl: './certificate.component.html',
  styleUrl: './certificate.component.css'
})
export class CertificateComponent {
  
  careerTable: any;
  careerTablelist: any;
  careerTableObj: any;
  dataParam: any = {};
  careerModalRef: BsModalRef | undefined;
  accessToken: any;
  selectedCareer: any;
  careerObject: any;

  constructor(
    private toastr: SweetToastService,
    private modalService: BsModalService,
    private careerService: CareerService,
    private authService: AuthService

  ) { }

  ngOnInit(): void {
    this.accessToken = this.authService.getAccessToken();
    let tokenInf: any = localStorage.getItem('tokenInfo');
    const tokenInfo = JSON.parse(tokenInf);
    if (tokenInfo && tokenInfo.accessToken) {
      this.accessToken = tokenInfo.accessToken;
    }
    this.careerTableGrid();
  }

  careerTableGrid() {
    const that = this;
    this.careerTable = $('#careerTable');

    // $.fn.dataTable.ext.errMode = 'none';
    ($.fn as any).dataTable.ext.errMode = 'none';

    this.careerTableObj = this.careerTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: {
        url: this.careerService.getDataTableUrl(),
        type: 'GET',
        data: function (sendData: any) {
          sendData.dataParam = 2;
          sendData.moduleNo = 2
        },
        beforeSend: function (xhr: any) {
          xhr.setRequestHeader('x-access-token', that.accessToken);
          xhr.setRequestHeader('Content-Type', "application/json");
        },
        dataSrc: function (response: any) {
          response.draw = response.obj.draw;
          response.recordsTotal = response.obj.recordsTotal;
          response.recordsFiltered = response.obj.recordsFiltered;
          return response.obj.data;
        },
        error: function (request: any) {
          // console.log('request.responseText', request.responseText);
        }
      },
      'order': [[2, 'asc']],
      columns: [
        {
          title: 'SL',
          width: '60px',
          data: 'id',
          class: 'text-center',
          visible: true
        },
        {
          width: '150px',
          title: 'Certificate Name',
          data: 'title',
          className: "text-center",
          visible: true
        },
        {
          width: '60px',
          className: "text-center",
          title: 'Order',
          data: 'order',
          visible: true
        },
        {
          width: '100px',
          className: "text-center status",
          title: 'Status',
          data: 'isActive',
          render: function (data: any) {
            if (data == 1) {
              return '<span class="active">Active</span>'
            } else {
              return '<span class="inactive">Inactive </span>'
            }
          }
        },

      ],
      responsive: true,
      select: true,
      autoWidth: true,
      rowCallback: (row: Node, data: any[] | object) => {
        // $('td', row).bind('click', () => {
        //   that.selecDataRow(data);
        // });

        $(row).off('click').on('click', () => {

          $(this.careerTable).find('tr.selected').removeClass('selected');

          $(row).addClass('selected');

          this.selecDataRow(data);
        });


        return row;
      }
    });
  }

  selecDataRow(getVal: any) {
    this.selectedCareer = getVal;
    this.findCareerById();
  }

  findCareerById() {
    const reqObj = { id: this.selectedCareer.id };
    this.careerService.getById(reqObj).subscribe(
      res => {
        this.careerObject = res.data ? res.data : {};
      }
    )
  }

  selectLookType(token: any) {
    // console.log(token);

    if (token == 'A') {

    } else if (token == 'U') {

    } else if (token == 'S') {

    } else {

    }

  }

  addCertificateModal(): void {
    const initialState = {
      selectedCareer: null,
      token: 'A'
    };
    this.careerModalRef = this.modalService.show(AddCertificateComponent, { class: 'modal-lg', initialState });
    this.careerModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.careerTableObj.draw();
        }
      }
    )
  }

  editCertificateModal(): void {

    if (!this.careerObject) {
      this.toastr.warning('Please select a career item');
      return;
    }

    const initialState = {
      selectedCareer: this.careerObject,
      token: 'E'
    };
    this.careerModalRef = this.modalService.show(AddCertificateComponent, { class: 'modal-lg', initialState });
    this.careerModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.careerTableObj.draw();
        }
      }
    )
  }




  deleteCertificate() {

    const initialState = {
      title: 'Do you want to delete?'
    };

    if (!this.careerObject) {
      this.toastr.warning('Please select a Item');
      return;
    }

    if (this.careerObject) {

      this.careerModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, class: 'modal-md' });

      this.careerModalRef.content.onClose.subscribe((res: any) => {
        if (res) {
          this.careerService.delete(this.careerObject.id).subscribe(
            {
              next: (res) => {

                if (res.info.success) {
                  this.toastr.success(res.info.message);
                  this.careerTableObj.draw();
                  this.careerObject = null;
                  this.selectedCareer = null;
                } else {
                  this.toastr.error("response was not successful", res);
                }
              }, error: (error) => {
                this.toastr.error(res.message);
              }
            }
          );
        }
      })
    }
  }


  
}