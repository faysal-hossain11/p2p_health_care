import { Component, OnInit } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
// import { SweetToastService } from '../../_core/service/sweet-toast.service';
import { AddBannerComponent } from './add-banner/add-banner.component';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { BannerService } from '../_core/service/banner.service';
import { AuthService } from '../../service/auth.service';
import { SweetToastService } from '../_core/service/sweet-toast.service';
import 'datatables.net';
import $ from 'jquery';


@Component({
  selector: 'app-banner',
  templateUrl: './banner.component.html',
  styleUrls: ['./banner.component.css']
})
export class BannerComponent implements OnInit {


  bannerTable: any;
  bannerTablelist: any;
  bannerTableObj: any;
  dataParam: any = {};
  bannerModalRef: BsModalRef | undefined;

  accessToken: any;
  selectedBanner: any;
  bannerObject: any;

  constructor(
    private toastr: SweetToastService,
    private modalService: BsModalService,
    private bannerService: BannerService,
    private authService: AuthService

  ) { }

  ngOnInit(): void {
    this.accessToken = this.authService.getAccessToken();
    let tokenInf: any = localStorage.getItem('tokenInfo');
    const tokenInfo = JSON.parse(tokenInf);
    if (tokenInfo && tokenInfo.accessToken) {
      this.accessToken = tokenInfo.accessToken;
    }
    this.bannerTableGrid();
  }

  bannerTableGrid() {
    const that = this;
    this.bannerTable = $('#bannerTable');

    // $.fn.dataTable.ext.errMode = 'none';
    ($.fn as any).dataTable.ext.errMode = 'none';

    this.bannerTableObj = this.bannerTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: {
        url: this.bannerService.getDataTableUrl(),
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
      'order': [[6, 'asc']],
      columns: [
        {
          title: 'SL',
          width: '70px',
          data: 'id',
          class: 'text-center',
          visible: true
        },
        {
          width: '150px',
          "className": "text-center",
          title: 'Photo',
          data: 'photo',
          render: function (data: any, type: any, row: any) {
            return '<img src="' + row.photo + '" style="width: 120px!important; height: 50px!important;" class="rounded">';
          }
        },
        {
          width: '200px',
          title: 'Alt Text',
          data: 'imageAltText',
          name: 'imageAltText',
          visible: true
        },
        {
          title: 'Banner Title',
          data: 'bannerTitle',
          visible: true,
          render: function (data: any, type: any, row: any) {
            if(data){
              return `${data?.slice(0, 100)}...`;
            }else{
              return "";
            }
          }
        },
        {
          title: 'Subtitle',
          data: 'subTitle',
          visible: true,
          render: function (data: any, type: any, row: any) {
            if(data){
              return `${data?.slice(0, 100)}...`;
            }else{
              return "";
            }
          }
        },
        {
          title: 'Short Description',
          data: 'shortDesc',
          visible: true,
          render: function (data: any, type: any, row: any) {
            if(data){
              return `${data?.slice(0, 100)}...`;
            }else{
              return "";
            }
          }
        },
        {
          width: '100px',
          title: 'Order No',
          data: 'order',
          class: 'text-center',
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
        // $('td', row).bind('click', () => {
        //   that.selecDataRow(data);
        // });

        $(row).off('click').on('click', () => {

          $(this.bannerTable).find('tr.selected').removeClass('selected');

          $(row).addClass('selected');

          this.selecDataRow(data);
        });


        return row;
      }
    });
  }

  selecDataRow(getVal: any) {
    this.selectedBanner = getVal;
    this.findCareerById();
  }

  findCareerById() {
    const reqObj = { id: this.selectedBanner.id };
    this.bannerService.getById(reqObj).subscribe(
      res => {
        this.bannerObject = res.data ? res.data : {};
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

  addBannerModal(): void {
    const initialState = {
      selectedBanner: null,
      token: 'A'
    };
    this.bannerModalRef = this.modalService.show(AddBannerComponent, { class: 'modal-lg', initialState });
    this.bannerModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.bannerTableObj.draw();
        }
      }
    )
  }

  editBannerModal(): void {

    if (!this.bannerObject) {
      this.toastr.warning('Please select a banner item');
      return;
    }

    const initialState = {
      selectedBanner: this.bannerObject,
      token: 'E'
    };
    this.bannerModalRef = this.modalService.show(AddBannerComponent, { class: 'modal-lg', initialState });
    this.bannerModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.bannerTableObj.draw();
        }
      }
    )
  }




  deleteBanner() {

    const initialState = {
      title: 'Do you want to delete?'
    };

    if (!this.bannerObject) {
      this.toastr.warning('Please select a Item');
      return;
    }

    if (this.bannerObject) {

      this.bannerModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, class: 'modal-md' });

      this.bannerModalRef.content.onClose.subscribe((res: any) => {
        if (res) {
          this.bannerService.delete(this.bannerObject.id).subscribe(
            {
              next: (res) => {

                if (res.info.success) {
                  this.toastr.success(res.info.message);
                  this.bannerTableObj.draw();
                  this.bannerObject = null;
                  this.selectedBanner = null;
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
