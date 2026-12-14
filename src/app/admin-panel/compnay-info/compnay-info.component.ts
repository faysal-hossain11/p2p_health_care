import { Component, OnInit } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../service/auth.service';
import { AddCompnayInfoComponent } from './add-compnay-info/add-compnay-info.component';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { CompanyInfoService } from '../_core/service/company-info.service';

@Component({
  selector: 'app-compnay-info',
  templateUrl: './compnay-info.component.html',
  styleUrl: './compnay-info.component.css'
})
export class CompnayInfoComponent implements OnInit {

  companyInfoTable: any;
  companyInfoTablelist: any;
  companyInfoTableObj: any;
  dataParam: any = {};
  companyInfoModalRef: BsModalRef | undefined;
  accessToken: any;
  selectedCompanyInfo: any;
  companyInfoObject: any;

  constructor(
    private toastr: ToastrService,
    private modalService: BsModalService,
    private companyInfoService: CompanyInfoService,
    private authService: AuthService,


  ) { }

  ngOnInit(): void {
    this.accessToken = this.authService.getAccessToken();
    let tokenInf: any = localStorage.getItem('tokenInfo');
    const tokenInfo = JSON.parse(tokenInf);
    if (tokenInfo && tokenInfo.accessToken) {
      this.accessToken = tokenInfo.accessToken;
    }
    this.companyInfoTableGrid();
  }

  companyInfoTableGrid() {
    const that = this;
    this.companyInfoTable = $('#companyInfoTable');
    $.fn.dataTable.ext.errMode = 'none';
    this.companyInfoTableObj = this.companyInfoTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: {
        url: this.companyInfoService.getDataTableUrl(),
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
          title: 'Hotline',
          width: '130px',
          data: 'hotline',
          visible: true
        },
        {
          title: 'Email',
          data: 'email',
          visible: true
        },
        {
          title: 'Phone 1',
          data: 'phone1',
          visible: true
        },
        {
          title: 'Phone 2',
          data: 'phone2',
          visible: true
        },
        {
          title: 'Tel 1',
          data: 'telPhone1',
          visible: true
        },
        {
          title: 'Tel 2',
          data: 'telPhone2',
          visible: true
        },
        {
          title: 'Branch Msg',
          data: 'branchMsg',
          visible: true
        },
        {
          title: 'Whatsapp',
          data: 'whatsapp',
          visible: true
        },
        {
          title: 'Address',
          data: 'address',
          visible: true
        },
        {
          title: 'Webiste',
          data: 'webisteUrl',
          visible: true
        },
        {
          "className": "text-center",
          witdth: '100px',
          title: 'Logo',
          data: 'photo',
          render: function (data: any, type: any, row: any) {
            return '<img src="' + row.photo + '" style="width: 240px!important; height: 90px!important;">';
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
        $('td', row).bind('click', () => {
          that.selecDataRow(data);
        });
        return row;
      }
    });
  }

  selecDataRow(getVal: any) {
    this.selectedCompanyInfo = getVal;
    this.companyInfoList();
  }

  companyInfoList() {
    const reqObj = { id: this.selectedCompanyInfo.id };
    this.companyInfoService.getById(reqObj).subscribe(
      res => {
        this.companyInfoObject = res.data ? res.data : {};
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

  addCompanyInfoModal(): void {
    const initialState = {
      selectedCompanyInfo: null,
      token: 'A'
    };
    this.companyInfoModalRef = this.modalService.show(AddCompnayInfoComponent, { class: 'modal-lg', initialState });
    this.companyInfoModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.companyInfoTableObj.draw(true);
        }
      }
    )
  }

  editCompanyInfoModal(): void {

    if (!this.companyInfoObject) {
      this.toastr.warning('Please select a popup item');
      return;
    }

    const initialState = {
      selectedCompanyInfo: this.companyInfoObject,
      token: 'E'
    };
    this.companyInfoModalRef = this.modalService.show(AddCompnayInfoComponent, { class: 'modal-lg', initialState });
    this.companyInfoModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.companyInfoTableObj.draw(true);
        }
      }
    )
  }



  deleteCompanyInfo() {

    const initialState = {
      title: 'Do you want to delete?'
    };

    if (!this.companyInfoObject) {
      this.toastr.warning('Please select a Item');
      return;
    }

    if (this.companyInfoObject) {

      this.companyInfoModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, class: 'modal-md' });

      this.companyInfoModalRef.content.onClose.subscribe((res: any) => {
        if (res) {
          this.companyInfoService.delete(this.companyInfoObject.id).subscribe(
            {
              next: (res) => {

                if (res.info.success) {
                  this.toastr.success(res.info.message);
                  this.companyInfoTableObj.draw(true);
                  this.companyInfoObject = null;
                  this.selectedCompanyInfo = null;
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
