import { Component, OnInit } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { SweetToastService } from '../_core/service/sweet-toast.service';
import { AuthService } from '../../service/auth.service';
import { AddOurBranchComponent } from './add-our-branch/add-our-branch.component';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { BannerService } from '../_core/service/banner.service';
import { OurBranchService } from '../_core/service/our-branch.service';

@Component({
  selector: 'app-our-branch',
  templateUrl: './our-branch.component.html',
  styleUrl: './our-branch.component.css'
})
export class OurBranchComponent implements OnInit {

  branchTable: any;
  branchTableObj: any;
  branchModalRef: BsModalRef | undefined;

  accessToken: any;
  selectedBranch: any; // The raw row data from DataTable
  branchObject: any;   // The full object fetched by ID

  constructor(
    private toastr: SweetToastService,
    private modalService: BsModalService,
    private branchService: OurBranchService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.accessToken = this.authService.getAccessToken();
    let tokenInf: any = localStorage.getItem('tokenInfo');
    if (tokenInf) {
      const tokenInfo = JSON.parse(tokenInf);
      if (tokenInfo && tokenInfo.accessToken) {
        this.accessToken = tokenInfo.accessToken;
      }
    }
    this.initBranchTable();
  }

  initBranchTable() {
    const that = this;
    this.branchTable = $('#branchTable'); // Ensure your HTML table has this ID

    ($.fn as any).dataTable.ext.errMode = 'none';

    this.branchTableObj = this.branchTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: {
        url: this.branchService.getDataTableUrl(),
        type: 'GET',
        data: function (sendData: any) {
          sendData.dataParam = 2; // Keep your existing logic
          sendData.moduleNo = 2;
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
        }
      },
      'order': [[1, 'asc']], // Sort by Branch Name
      columns: [
        {
          title: 'SL',
          width: '50px',
          data: 'id',
          className: 'text-center'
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
          title: 'Branch Name',
          data: 'branchName',
          visible: true,
          render: function (data: any) {
            if (data) {
              return `${data?.slice(0, 100)}...`;
            }
            return "";
          }
        },
        {
          width: '400px',
          title: 'Description',
          data: 'description',
          render: function (data: any, type: any, row: any) {
            if (data) {
              return `${data?.slice(0, 100)}...`;
            }
            return "";
          }
        },
        {
          title: 'Manager',
          data: 'managerName',
        },
        {
          title: 'Phone',
          data: 'phoneNumbers',
        },
        {
          width: '100px',
          title: 'Order',
          data: 'order',
          className: 'text-center'
        },
        {
          width: '100px',
          className: "text-center status",
          title: 'Status',
          data: 'isActive',
          render: function (data: any) {
            return data == 1 ? '<span class="active">Active</span>' : '<span class="inactive">Inactive</span>';
          }
        },
      ],
      responsive: true,
      select: true,
      rowCallback: (row: Node, data: any) => {
        $(row).off('click').on('click', () => {
          $(this.branchTable).find('tr.selected').removeClass('selected');
          $(row).addClass('selected');
          this.selectDataRow(data);
        });
        return row;
      }
    });
  }

  selectDataRow(getVal: any) {
    this.selectedBranch = getVal;
    this.findBranchById();
  }

  findBranchById() {
    const reqObj = { id: this.selectedBranch.id };
    this.branchService.getById(reqObj).subscribe(res => {
      this.branchObject = res.data ? res.data : {};
    });
  }

  addOurBranchModal(): void {
    const initialState = {
      selectedBranch: null,
      token: 'A'
    };
    this.branchModalRef = this.modalService.show(AddOurBranchComponent, { class: 'modal-lg', initialState });
    this.branchModalRef.content.onClose.subscribe((res: any) => {
      if (res) {
        this.branchTableObj.draw();
      }
    });
  }

  editOurBranchModal(): void {
    if (!this.branchObject) {
      this.toastr.warning('Please select a branch item from the list');
      return;
    }

    const initialState = {
      selectedBranch: this.branchObject,
      token: 'E'
    };
    this.branchModalRef = this.modalService.show(AddOurBranchComponent, { class: 'modal-lg', initialState });
    this.branchModalRef.content.onClose.subscribe((res: any) => {
      if (res) {
        this.branchTableObj.draw();
      }
    });
  }

  deleteOurBranch() {
    if (!this.branchObject) {
      this.toastr.warning('Please select an item to delete');
      return;
    }

    const initialState = { title: 'Do you want to delete this branch?' };
    this.branchModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, class: 'modal-md' });

    this.branchModalRef.content.onClose.subscribe((res: any) => {
      if (res) {
        this.branchService.delete(this.branchObject.id).subscribe({
          next: (response) => {
            if (response.info.success) {
              this.toastr.success(response.info.message);
              this.branchTableObj.draw();
              this.branchObject = null;
              this.selectedBranch = null;
            } else {
              this.toastr.error("Failed to delete", response.info.message);
            }
          },
          error: (err) => {
            this.toastr.error('Error occurred while deleting');
          }
        });
      }
    });
  }
}