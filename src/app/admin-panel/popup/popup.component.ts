import { Component, OnInit } from '@angular/core';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { AddPopupComponent } from './add-popup/add-popup.component';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { SweetToastService } from '../_core/service/sweet-toast.service';
import { AuthService } from '../../service/auth.service';
import { PopupService } from '../_core/service/popup.service';

import 'datatables.net';
import $ from 'jquery';

@Component({
  selector: 'app-popup',
  templateUrl: './popup.component.html',
  styleUrls: ['./popup.component.css']
})
export class PopupComponent implements OnInit {

  
    
    popupTable: any;
    popupTablelist: any;
    popupTableObj: any;
    dataParam: any = {};
    popupModalRef: BsModalRef | undefined;
    accessToken: any;
    selectedPopup: any;
    popupObject: any;
  
    constructor(
      private toastr: SweetToastService,
      private modalService: BsModalService,
      private popupService: PopupService,
      private authService: AuthService,

  
    ) { }
  
    ngOnInit(): void {
      this.accessToken = this.authService.getAccessToken();
      let tokenInf: any = localStorage.getItem('tokenInfo');
      const tokenInfo = JSON.parse(tokenInf);
      if (tokenInfo && tokenInfo.accessToken) {
        this.accessToken = tokenInfo.accessToken;
      }
      this.popupTableGrid();
    }
  
    popupTableGrid() {
      const that = this;
      this.popupTable = $('#popupTable');
      // $.fn.dataTable.ext.errMode = 'none';
      ($.fn as any).dataTable.ext.errMode = 'none';
      
      this.popupTableObj = this.popupTable.DataTable({
        pagingType: 'full_numbers',
        pageLength: 10,
        serverSide: true,
        processing: true,
        ajax: {
          url: this.popupService.getDataTableUrl(),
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
            width: '50px',
            data: 'id',
            class: 'text-center',
            visible: true
          },
          {
            className: "text-start",
            title: 'Photo',
            data: 'photo',
            render: function (data: any, type: any, row: any) {
              return '<img src="' + row.photo + '" style="width: 120px!important; height: 50px!important;" class="rounded">';
            }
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
          // return row;

          $(row).off('click').on('click', () => {

            $(this.popupTable).find('tr.selected').removeClass('selected');

            $(row).addClass('selected');

            this.selecDataRow(data);
				  });
          
          return row;

        }
      });
    }
  
    selecDataRow(getVal: any) {
      this.selectedPopup = getVal;
      this.findCareerById();
    }
  
    findCareerById() {
      const reqObj = { id: this.selectedPopup.id };
      this.popupService.getById(reqObj).subscribe(
        res => {
          this.popupObject = res.data ? res.data : {};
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
  
    addPopupModal(): void {
      const initialState = {
        selectedPopup: null,
        token: 'A'
      };
      this.popupModalRef = this.modalService.show(AddPopupComponent, { class: 'modal-lg', initialState });
      this.popupModalRef.content.onClose.subscribe(
        (res: any) => {
          if (res) {
            this.popupTableObj.draw();
          }
        }
      )
    }
  
    editPopupModal(): void {
  
      if (!this.popupObject) {
        this.toastr.warning('Please select a popup item');
        return;
      }
  
      const initialState = {
        selectedPopup: this.popupObject,
        token: 'E'
      };

      this.popupModalRef = this.modalService.show(AddPopupComponent, { class: 'modal-lg', initialState });
      this.popupModalRef.content.onClose.subscribe(
        (res: any) => {
          if (res) {
            this.popupTableObj.draw();
          }
        }
      )
      
    }
  
  
  
  
    deletePopup() {
  
      const initialState = {
        title: 'Do you want to delete?'
      };
  
      if (!this.popupObject) {
        this.toastr.warning('Please select a Item');
        return;
      }
  
      if (this.popupObject) {
  
        this.popupModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, class: 'modal-md' });
  
        this.popupModalRef.content.onClose.subscribe((res: any) => {
          if (res) {
            this.popupService.delete(this.popupObject.id).subscribe(
              {
                next: (res) => {
  
                  if (res.info.success) {
                    this.toastr.success(res.info.message);
                    this.popupTableObj.draw();
                    this.popupObject = null;
                    this.selectedPopup = null;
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
