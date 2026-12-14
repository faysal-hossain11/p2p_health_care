import { Component, OnInit } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { SweetToastService } from '../_core/service/sweet-toast.service';
import { AuthService } from '../../service/auth.service';
import { AddPackageComponent } from './add-package/add-package.component';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { PackagesnService } from '../_core/service/packagesn.service';

@Component({
  selector: 'app-package',
  templateUrl: './package.component.html',
  styleUrl: './package.component.css'
})
export class PackageComponent implements OnInit {

  packageTable: any;
  packageTableObj: any;
  dataParam: any = {};
  packageModalRef: BsModalRef | undefined;
  accessToken: any;
  selectedPackage: any;
  packageObject: any;

  constructor(
    private toastr: SweetToastService,
    private modalService: BsModalService,
    private packageService: PackagesnService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.accessToken = this.authService.getAccessToken();
    this.packageTableGrid();
  }

  packageTableGrid() {
    let that = this;
    ($.fn as any).dataTable.ext.errMode = 'none';
    this.packageTable = $('#packageTable');
    this.packageTableObj = this.packageTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: {
        url: this.packageService.getDataTableUrl(),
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
      'order': [[5, 'asc']],
      columns: [
        {
          width: '40px',
          title: 'SL',
          data: 'id',
          className: "text-center",
          visible: true
        },
        {
          width: '130px',
          title: 'Test Included',
          data: 'testCount',
          className: "text-center",
          visible: true
        },
        {
          width: '300px',
          title: 'Package Name',
          data: 'packageName',
          visible: true
        },
        {
          width: '130px',
          title: 'Price',
          data: 'packagePrice',
          className: "text-center",
          visible: true
        },
        {
          title: 'Items',
          data: 'packageItems',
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
          width: '80px',
          title: 'Order',
          data: 'order',
          className: "text-center",
          visible: true
        },
        {
          width: '110px',
          className: "text-center",
          title: 'Is Popular',
          data: 'isPopular',
          render: function (data: any) {
            if (data == 1) {
              return '<span class="active">Yes</span>'
            } else {
              return '<span class="inactive">-</span>'
            }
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
      rowCallback: (row: Node, data: any[] | Object) => {
        $('td', row).bind('click', () => {
          that.selecDataRow(data);
        });
        return row;
      }
    });
  }

  selecDataRow(getVal: any) {
    this.selectedPackage = getVal;
    this.findPackageById();
  }

  findPackageById() {
    const reqObj = { id: this.selectedPackage.id };
    this.packageService.findById(reqObj).subscribe(
      (res: any) => {
        this.packageObject = res.data ? res.data : {};
      }
    )
  }

  selectLookType(token: any) {

  }

  addPackageModal(): void {
    const initialState = {
      selectedPackage: null,
      token: 'A'
    };
    this.packageModalRef = this.modalService.show(AddPackageComponent, { class: 'modal-lg', initialState });
    this.packageModalRef.content?.onClose?.subscribe(
      (res: any) => {
        if (res) {
          this.packageTableObj.draw();
        }
      }
    )
  }

  editPackageModal(): void {

    if (!this.selectedPackage) {
      this.toastr.warning('Please select a Package');
      return;
    }



    const initialState = {
      selectedPackage: this.selectedPackage,
      token: 'E'
    };
    this.packageModalRef = this.modalService.show(AddPackageComponent, { class: 'modal-lg', initialState });
    this.packageModalRef.content?.onClose?.subscribe(
      (res: any) => {
        if (res) {
          this.packageTableObj.draw();
        }
      }
    )
  }


  deletePackage() {

    const initialState = {
      title: 'Do you want to delete?'
    };

    if (!this.packageObject) {
      this.toastr.warning('Please select a Item');
      return;
    }

    if (this.packageObject) {

      this.packageModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, class: 'modal-md' });

      this.packageModalRef.content?.onClose?.subscribe((res: any) => {
        if (res) {
          this.packageService.delete(this.packageObject.id).subscribe(
            {
              next: (res: any) => {

                if (res.info.success) {
                  this.toastr.success(res.info.message);
                  this.packageTableObj.draw();
                  this.packageObject = null;
                  this.selectedPackage = null;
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
