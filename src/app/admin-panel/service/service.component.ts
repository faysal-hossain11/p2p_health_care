import { Component, OnInit } from '@angular/core';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { AddServiceComponent } from './add-service/add-service.component';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { SweetToastService } from '../_core/service/sweet-toast.service';
import { AuthService } from '../../service/auth.service';
import { ServicesService } from '../_core/service/services.service';
import 'datatables.net';
import $ from 'jquery';

@Component({
  selector: 'app-service',
  templateUrl: './service.component.html',
  styleUrls: ['./service.component.css']
})

export class ServiceComponent implements OnInit {

  serviceTable: any;
  serviceTablelist: any;
  serviceTableObj: any;
  dataParam: any = {};
  serviceModalRef: BsModalRef | undefined;
  accessToken: any;
  selectedService: any;
  serviceObject: any;

  constructor(
    private toastr: SweetToastService,
    private modalService: BsModalService,
    private servicesService: ServicesService,
    private authService: AuthService

  ) { }

  ngOnInit(): void {
    this.accessToken = this.authService.getAccessToken();
    let tokenInf: any = localStorage.getItem('tokenInfo');
    const tokenInfo = JSON.parse(tokenInf);
    if (tokenInfo && tokenInfo.accessToken) {
      this.accessToken = tokenInfo.accessToken;
    }
    this.serviceTableGrid();
  }

  serviceTableGrid() {
    const that = this;
    this.serviceTable = $('#serviceTable');
    ($.fn as any).dataTable.ext.errMode = 'none';
    this.serviceTableObj = this.serviceTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: {
        url: this.servicesService.getDataTableUrl(),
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
      'order': [[9, 'asc']],
      columns: [
        {
          title: 'ID',
          data: 'id',
          visible: false
        },
        {
          width: '70px',
          title: 'SL',
          data: 'id',
          className: "text-center",
          visible: true
        },
        {
          width: '130px',
          "className": "text-center",
          title: 'Photo',
          data: 'photo',
          render: function (data: any, type: any, row: any) {
            return '<img src="' + row.photo + '" style="width: 120px!important; height: 50px!important;" class="rounded">';
          }
        },
        {
          "className": "text-center",
          title: 'Icon',
          data: 'icon',
          render: function (data: any, type: any, row: any) {
            return `<i class="${row.icon} text-secondary" style="font-size: 20px;"></i>`;
          }
        },
        {
          width: '120px',
          title: 'Media Type',
          data: 'mediaType',
          "className": "text-center",
          visible: true
        },
        {
          title: 'Service Name',
          data: 'serviceName',
          visible: true
        },
        // {
        //   title: 'Slug',
        //   data: 'slug',
        //   visible: true
        // },
        {
          width: '340px',
          title: 'Short Desc',
          data: 'shortDesc',
          visible: true,
          render: function (data: any, type: any, row: any) {

            if (!data) return "";

            // backend sends HTML string; show a plain-text preview
            const tmp = document.createElement('div');
            tmp.innerHTML = data;
            const text = (tmp.textContent || tmp.innerText || '').trim();

            if (!text) return "";
            return `${text.slice(0, 80)}...`;
          }
        },

        {
          width: '340px',
          title: 'Descriptions',
          data: 'longDescription',
          visible: true,
          render: function (data: any, type: any, row: any) {

            if (!data) return "";

            // backend sends HTML string; show a plain-text preview
            const tmp = document.createElement('div');
            tmp.innerHTML = data;
            const text = (tmp.textContent || tmp.innerText || '').trim();

            if (!text) return "";
            return `${text.slice(0, 80)}...`;
          }
        },
        
       
        {
          width: '80px',
          title: 'Order',
          data: 'order',
          className: "text-center",
          visible: true
        },
        
        {
          width: '120px',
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
        $(row).off('click').on('click', () => {

          $(this.serviceTable).find('tr.selected').removeClass('selected');

          $(row).addClass('selected');

          this.selecDataRow(data);
        });

        return row;
      }
    });
  }

  selecDataRow(getVal: any) {
    this.selectedService = getVal;
    this.findCareerById();
  }

  findCareerById() {
    const reqObj = { id: this.selectedService.id };
    this.servicesService.getById(reqObj).subscribe(
      res => {
        this.serviceObject = res.data ? res.data : {};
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

  addServiceModal(): void {
    const initialState = {
      selectedService: null,
      token: 'A'
    };
    this.serviceModalRef = this.modalService.show(AddServiceComponent, { class: 'modal-lg', initialState });
    this.serviceModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.serviceTableObj.draw();
        }
      }
    )
  }

  editServiceModal(): void {

    if (!this.serviceObject) {
      this.toastr.warning('Please select a Service item');
      return;
    }

    const initialState = {
      selectedService: this.serviceObject,
      token: 'E'
    };
    this.serviceModalRef = this.modalService.show(AddServiceComponent, { class: 'modal-lg', initialState });
    this.serviceModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.serviceTableObj.draw();
        }
      }
    )
  }




  deleteService() {

    const initialState = {
      title: 'Do you want to delete?'
    };

    if (!this.serviceObject) {
      this.toastr.warning('Please select a Item');
      return;
    }

    if (this.serviceObject) {

      this.serviceModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, class: 'modal-md' });

      this.serviceModalRef.content.onClose.subscribe((res: any) => {
        if (res) {
          this.servicesService.delete(this.serviceObject.id).subscribe(
            {
              next: (res) => {

                if (res.info.success) {
                  this.toastr.success(res.info.message);
                  this.serviceTableObj.draw();
                  this.serviceObject = null;
                  this.selectedService = null;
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
