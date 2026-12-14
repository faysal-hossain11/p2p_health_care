import { Component, OnInit } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { SweetToastService } from '../_core/service/sweet-toast.service';
import { AuthService } from '../../service/auth.service';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { AddSpecialityComponent } from './add-speciality/add-speciality.component';
import { SpecialityService } from '../_core/service/speciality.service';

// import * as $ from 'jquery';
// import 'datatables.net';
// import 'datatables.net-buttons';
// import 'datatables.net-select';

import 'datatables.net';
import $ from 'jquery';

@Component({
  selector: 'app-speciality',
  templateUrl: './speciality.component.html',
  styleUrls: ['./speciality.component.css']
})
export class SpecialityComponent implements OnInit {

  specialityTable: any;
  specialityTablelist: any;
  specialityTableObj: any;
  dataParam: any = {};
  specialityModalRef: BsModalRef | undefined;
  accessToken: any;
  selecteSpeciality: any;
  specialityObject: any;

  constructor(
    private toastr: SweetToastService,
    private modalService: BsModalService,
    private specialityService: SpecialityService,
    private authService: AuthService

  ) { }

  ngOnInit(): void {
    this.accessToken = this.authService.getAccessToken();
    let tokenInf: any = localStorage.getItem('tokenInfo');
    const tokenInfo = JSON.parse(tokenInf);
    if (tokenInfo && tokenInfo.accessToken) {
      this.accessToken = tokenInfo.accessToken;
    }
    this.specialityTableGrid();
  }

  specialityTableGrid() {
    const that = this;
    this.specialityTable = $('#specialityTable');
    // $.fn.dataTable.ext.errMode = 'none';

    ($.fn as any).dataTable.ext.errMode = 'none';

    this.specialityTableObj = this.specialityTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: {
        url: this.specialityService.getDataTableUrl(),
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
          width: '80px',
          title: 'SL',
          data: 'id',
          visible: true
        },
        {
          title: 'Speciality',
          data: 'specialityName',
          visible: true
        },
        {
          width: '70px',
          title: 'Order',
          data: 'order',
          visible: true
        },       
        {
          width: '200px',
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
        }
      ],
      responsive: true,
      select: true,
      autoWidth: true,
      rowCallback: (row: Node, data: any[] | object) => {

        $(row).off('click').on('click', () => {

          $(this.specialityTable).find('tr.selected').removeClass('selected');

          $(row).addClass('selected');

          this.selecDataRow(data);
        });

        return row;
      }
    });
  }

  selecDataRow(getVal: any) {
    this.selecteSpeciality = getVal;
    this.findSpecialityById();
  }

  findSpecialityById() {
    const reqObj = { id: this.selecteSpeciality.id };
    this.specialityService.getById(reqObj).subscribe(
      res => {
        this.specialityObject = res.data ? res.data : {};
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

  addSpecialityModal(): void {
    const initialState = {
      selecteSpeciality: null,
      token: 'A'
    };
    this.specialityModalRef = this.modalService.show(AddSpecialityComponent, { class: 'modal-lg', initialState });
    this.specialityModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.specialityTableObj.draw();
        }
      }
    )
  }

  editSpecialityModal(): void {

    if (!this.specialityObject) {
      this.toastr.warning('Please select a tender item');
      return;
    }

    const initialState = {
      selecteSpeciality: this.specialityObject,
      token: 'E'
    };
    this.specialityModalRef = this.modalService.show(AddSpecialityComponent, { class: 'modal-lg', initialState });
    this.specialityModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.specialityTableObj.draw();
        }
      }
    )
  }




  deleteSpeciality() {

    const initialState = {
      title: 'Do you want to delete?'
    };

    if (!this.specialityObject) {
      this.toastr.warning('Please select a Item');
      return;
    }

    if (this.specialityObject) {

      this.specialityModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, class: 'modal-md' });

      this.specialityModalRef.content.onClose.subscribe((res: any) => {
        if (res) {
          this.specialityService.delete(this.specialityObject.id).subscribe(
            {
              next: (res) => {

                if (res.info.success) {
                  this.toastr.success(res.info.message);
                  this.specialityTableObj.draw();
                  this.specialityObject = null;
                  this.selecteSpeciality = null;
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
