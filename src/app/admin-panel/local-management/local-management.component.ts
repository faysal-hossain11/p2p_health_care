import { Component, OnInit } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { SweetToastService } from '../_core/service/sweet-toast.service';
import { AuthService } from '../../service/auth.service';
import { LocalManagementService } from '../_core/service/local-management.service';
import { AddLocalManagementComponent } from './add-local-management/add-local-management.component';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';

@Component({
  selector: 'app-local-management',
  templateUrl: './local-management.component.html',
  styleUrls: ['./local-management.component.css']
})
export class LocalManagementComponent implements OnInit {


  localManagementTable: any;
  localManagementTablelist: any;
  localManagementTableObj: any;
  dataParam: any = {};
  localManagementModalRef: BsModalRef | undefined;
  accessToken: any;
  selectedLocalManagement: any;
  localManagementObject: any;

  constructor(
    private toastr: SweetToastService,
    private modalService: BsModalService,
    private localManagementService: LocalManagementService,
    private authService: AuthService

  ) { }

  ngOnInit(): void {
    this.accessToken = this.authService.getAccessToken();
    let tokenInf: any = localStorage.getItem('tokenInfo');
    const tokenInfo = JSON.parse(tokenInf);
    if (tokenInfo && tokenInfo.accessToken) {
      this.accessToken = tokenInfo.accessToken;
    }
    this.localManagementTableGrid();
  }

  localManagementTableGrid() {
    const that = this;
    this.localManagementTable = $('#localManagementTable');
    $.fn.dataTable.ext.errMode = 'none';
    this.localManagementTableObj = this.localManagementTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: {
        url: this.localManagementService.getDataTableUrl(),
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
          title: 'ID',
          data: 'id',
          visible: false
        },
        {
          width: '60px',
          title: 'SL',
          data: 'id',
          className: "text-center",
          visible: true
        },
        {
          width: '150px',
          className: "text-center",
          title: 'Photo',
          data: 'photo',
          render: function (data: any, type: any, row: any) {
            return '<img src="' + row.photo + '" style="width: 120px!important; height: 50px!important;" class="rounded">';
          }
        },
        {
          title: 'Name',
          data: 'name',
          visible: true
        },
        {
          width: '150px',
          title: 'Designation',
          data: 'designation',
          visible: true
        },
        {
          width: '400px',
          title: 'Description',
          data: 'description',
          visible: true,
          render: function (data: any, type: any, row: any) {

            if (data) {
              return `${data?.slice(0, 100)}...`;
            } else {
              return "";
            }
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
        $('td', row).bind('click', () => {
          that.selecDataRow(data);
        });
        return row;
      }
    });
  }

  selecDataRow(getVal: any) {
    this.selectedLocalManagement = getVal;
    this.findLocalManagementById();
  }

  findLocalManagementById() {
    const reqObj = { id: this.selectedLocalManagement.id };
    this.localManagementService.getById(reqObj).subscribe(
      res => {
        this.localManagementObject = res.data ? res.data : {};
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

  addLocalManagementModal(): void {
    const initialState = {
      selectedLocalManagement: null,
      token: 'A'
    };
    this.localManagementModalRef = this.modalService.show(AddLocalManagementComponent, { class: 'modal-lg', initialState });
    this.localManagementModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.localManagementTableObj.draw();
        }
      }
    )
  }

  editLocalManagementModal(): void {

    if (!this.localManagementObject) {
      this.toastr.warning('Please select a Service item');
      return;
    }

    const initialState = {
      selectedLocalManagement: this.localManagementObject,
      token: 'E'
    };
    this.localManagementModalRef = this.modalService.show(AddLocalManagementComponent, { class: 'modal-lg', initialState });
    this.localManagementModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.localManagementTableObj.draw();
        }
      }
    )
  }




  deleteLocalManagement() {

    const initialState = {
      title: 'Do you want to delete?'
    };

    if (!this.localManagementObject) {
      this.toastr.warning('Please select a Item');
      return;
    }

    if (this.localManagementObject) {

      this.localManagementModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, class: 'modal-md' });

      this.localManagementModalRef.content.onClose.subscribe((res: any) => {
        if (res) {
          this.localManagementService.delete(this.localManagementObject.id).subscribe(
            {
              next: (res) => {

                if (res.info.success) {
                  this.toastr.success(res.info.message);
                  this.localManagementTableObj.draw();
                  this.localManagementObject = null;
                  this.selectedLocalManagement = null;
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
