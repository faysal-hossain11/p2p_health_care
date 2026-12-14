import { AfterViewInit, Component, OnInit } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { LookupService } from '../_core/service/lookup.service';
import { AddLookupComponent } from './add-lookup/add-lookup.component';
import { CompanyService } from '../../service/company.service';
import 'datatables.net';
import $ from 'jquery';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-lookup',
  templateUrl: './lookup.component.html',
  styleUrls: ['./lookup.component.css']
})
export class LookupComponent implements OnInit, AfterViewInit {

  lookupTable: any;
  galleryTablelist: any;
  lookupTableObj: any;
  dataParam: any = {};
  lookupModalRef: BsModalRef | undefined;
  accessToken: any;
  selecteLookup: any;
  lookupObject: any;
  lookupTypeList: any;

  constructor(
    private modalService: BsModalService,
    private lookupService: LookupService,
    private toastr: ToastrService,
    private companyService: CompanyService
  ) { }

  ngOnInit(): void {
    let tokenInf: any = localStorage.getItem('tokenInfo');
    const tokenInfo = JSON.parse(tokenInf);
    if (tokenInfo && tokenInfo.accessToken) {
      this.accessToken = tokenInfo.accessToken;
    }
    this.lookupTableGrid();
    this.getLookuptype();


  }


  ngAfterViewInit() {

    $("#lookupTable tr td .read-more-btn").on('click', function () {
      $(this).parents('.desc-container').toggleClass('active');
      $(this).toggleClass('active');

      if ($(this).hasClass('active')) {
        $(this).text('Read less');
      } else {
        $(this).text('Read more');
      }
    });
  }


  getLookuptype() {
    this.companyService.getLookupType().subscribe(
      res => {
        this.lookupTypeList = res.data ? res.data : [];
        // console.log('Look Up Type List', this.lookupTypeList);
      }
    )
  }


  lookupTableGrid() {
    let that = this;
    this.lookupTable = $('#lookupTable');
    // $.fn.dataTable.ext.errMode = 'none';
    ($.fn as any).dataTable.ext.errMode = 'none';

    this.lookupTableObj = this.lookupTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: {
        url: this.lookupService.getDataTableUrl(),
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
          width: '50px',
          className: "text-center",
          title: 'ID',
          data: 'id',
          visible: true
        },
        {
          title: 'SLID',
          data: 'orderNo',
          visible: false,
          width: '80px',
        },
        {
          title: 'Lookup Type',
          data: 'lookupType',
          visible: false
        },
        {
          title: 'moduleNo',
          data: 'moduleNo',
          name: 'moduleNo',
          visible: false
        },
        {
          width: '150px',
          title: 'Photo',
          data: 'photo',
          render: function (data: any, type: any, row: any) {
            if (row.photo) {
              const alt = row.imageAltText ? String(row.imageAltText) : '';
              return '<img src="' + row.photo + '" alt="' + alt + '" style="width: 120px!important; height: 50px!important;" class="rounded">';
            }
            return '';

          }
        },
        {
          title: 'Title',
          data: 'lookupTitle',
          name: 'lookupTitle',
          render: function (data: any, type: any, row: any) {
            if(data){
              return `${data?.slice(0, 100)}...`;
            }else{
              return "";
            }
          }
        },
        {
          width: '200px',
          title: 'Image Alt Text',
          data: 'imageAltText',
          visible: true,
          render: function (data: any) {
            if(data){
              return `${data?.slice(0, 100)}...`;
            }else{
              return "";
            }
          }
        },

        { 
          width: '300px',
          title: 'Short Description',
          data: 'shortDescription',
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
          width: '400px',
          title: 'Description',
          data: 'lookupDescription',
          visible: true,
          render: function (data: any) {
            if (!data) return "";

            // backend sends HTML string; show a plain-text preview
            const tmp = document.createElement('div');
            tmp.innerHTML = data;
            const text = (tmp.textContent || tmp.innerText || '').trim();

            if (!text) return "";
            return `${text.slice(0, 100)}...`;
          }
        },
        {
          width: '100px',
          className: "text-center",
          title: 'Order',
          data: 'orderNo',
        },
        {
          width: '100px',
          className: "text-center status",
          title: 'Status',
          data: 'activeStatus',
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
      rowCallback: (row: Node, data: any[] | Object) => {
        // $('td', row).bind('click', () => {
        //   that.selecDataRow(data);
        // });

        // $(row).off('click').on('click', () => {

        //   $(this.lookupTable).find('tr.selected').removeClass('selected');

        //   $(row).addClass('selected');

        //   this.selecDataRow(data);
        // });

        $('#lookupTable tbody').off('click', 'tr');

        $('#lookupTable tbody').on('click', 'tr', (event: any) => {
          const tr = $(event.currentTarget);

          // Ignore child/details row
          if (tr.hasClass('child')) {
            return;
          }

          // Toggle selected class
          if (tr.hasClass('selected')) {
            tr.removeClass('selected');
            this.selecteLookup = null;
            this.lookupObject = null;
          } else {
            this.lookupTableObj.$('tr.selected').removeClass('selected');
            tr.addClass('selected');

            const rowData = this.lookupTableObj.row(tr).data();
            if (rowData) {
              this.selecDataRow(rowData);
            }
          }
        });

        return row;
      }
    });
  }

  selecDataRow(getVal: any) {
    this.selecteLookup = getVal;
    this.lookupObject = null;
    this.getGallaryById();
  }

  getGallaryById() {
    const reqObj = { id: this.selecteLookup.id };
    this.lookupService.getById(reqObj).subscribe(
      res => {
        this.lookupObject = res.data ? res.data : {};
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

  addLookupModal(): void {
    const initialState = {
      selectedLookup: null,
      token: 'A'
    };
    this.lookupModalRef = this.modalService.show(AddLookupComponent, { class: 'modal-lg', initialState });
    this.lookupModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.lookupTableObj.draw(false);
        }
      }
    )
  }

  editLookupModal(): void {

    if (!this.selecteLookup) {
      this.toastr.warning('Please select a lookup')
      return;
    }

    // console.log("selecteLookup", this.selecteLookup)

    const initialState = {
      selectedLookup: this.selecteLookup,
      token: 'E'
    };
    this.lookupModalRef = this.modalService.show(AddLookupComponent, { class: 'modal-lg', initialState });
    this.lookupModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.lookupTableObj.draw(false);
        }
      }
    )
  }

  deleteLookup() {
    const initialState = {
      title: 'Do you want to delete?',
    };

    if (!this.lookupObject) {
      this.toastr.warning('Please select a lookup');
      return;
    }

    if (this.lookupObject) {
      this.lookupModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, class: 'modal-md' });

      this.lookupModalRef.content.onClose.subscribe((res: any) => {
        if (res) {
          // console.log(this.lookupObject.id)
          this.lookupService.delete(this.lookupObject.id).subscribe(
            {
              next: (res) => {
                if (res.info.success) {

                  this.toastr.success(res.info.message);
                  this.lookupTableObj.draw(false);
                  this.lookupObject = null;
                  this.selecteLookup = null;


                } else {
                  this.toastr.error("response was not successful", res);
                }
              }, error: (error) => {
                this.toastr.error(res.message);
              }
            });
        }
      })
    }
  }


}

