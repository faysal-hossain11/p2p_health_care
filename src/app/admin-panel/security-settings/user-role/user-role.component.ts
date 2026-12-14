import { Component, OnInit } from '@angular/core';
import { LookupService } from '../../_core/service/lookup.service';
import { UserRoleService } from '../../_core/service/user-role.service';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddUserRoleComponent } from './add-user-role/add-user-role.component';

import { CustomizeCookieService } from '../../../service/customize-cookie.service';
import { SweetToastService } from '../../_core/service/sweet-toast.service';
import { UserModalComponent } from '../../users/user-modal/user-modal.component';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';
@Component({
  selector: 'app-user-role',
  templateUrl: './user-role.component.html',
  styleUrls: ['./user-role.component.css']
})
export class UserRoleComponent implements OnInit {
  roleTable: any;
  roleTableObj: any;
  accessToken: any;
  selectedRole: any;
  selectedRoleData: any;
  roleModalRef: BsModalRef | undefined;

  constructor(
    private toastr: SweetToastService,
    private userRoleService: UserRoleService,
    private modalService: BsModalService,
    private cookie: CustomizeCookieService
  ) { }

  ngOnInit(): void {
    this.accessToken = this.cookie.get('accessToken');
    this.roleTableGrid();
  }

  roleTableGrid() {
    let that = this;
    this.roleTable = $('#roleTable');
    ($.fn as any).dataTable.ext.errMode = 'none';
    this.roleTableObj = this.roleTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: {
        url: this.userRoleService.getDataTableUrl(),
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
          // console.log(response.obj.data);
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
          class: 'text-center',
          title: 'Role Id',
          data: 'roleId',
          visible: true
        },
        {
          title: 'Role Name',
          data: 'roleName',
          name: 'roleName',
          visible: true
        }
      ],

      responsive: true,
      select: true,
      autoWidth: true,
      rowCallback: (row: Node, data: any[] | Object) => {
        // $('td', row).bind('click', () => {
        //   that.selecDataRow(data);
        // });
        // return row;


        $('#roleTable tbody').off('click', 'tr');

        $('#roleTable tbody').on('click', 'tr', (event: any) => {
          const tr = $(event.currentTarget);

          // Ignore child/details row
          if (tr.hasClass('child')) {
            return;
          }

          // Toggle selected class
          if (tr.hasClass('selected')) {
            tr.removeClass('selected');
            this.selectedRole = null;
            this.roleTableObj = null;
          } else {
            this.roleTableObj.$('tr.selected').removeClass('selected');
            tr.addClass('selected');

            const rowData = this.roleTableObj.row(tr).data();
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
    this.selectedRole = getVal;
    this.findRoleById();
  }

  findRoleById() {
    const reqObj = { id: this.selectedRole.id };

    this.userRoleService.getById(reqObj).subscribe(res => {
      this.selectedRoleData = res.data ? res.data : {};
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

  addUserRoleModal(): void {
    const initialState = {
      selectedRole: this.selectedRole,
      token: 'A'
    };
    this.roleModalRef = this.modalService.show(AddUserRoleComponent, { class: 'modal-lg', initialState });
    this.roleModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.roleTableObj.draw();
        }
      }
    )
  }


  editUserModal(): void {

    if (!this.selectedRole) {
      this.toastr.warning('Please select a user role');
      return;
    }

    const initialState = {
      title: "Update User Role",
      selectedRole: this.selectedRoleData,
      token: 'E'
    };

    this.roleModalRef = this.modalService.show(AddUserRoleComponent, { class: 'modal-lg', initialState });
    this.roleModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.roleTableObj.draw();
        }
      }
    )
  }



  deleteUser() {

    const initialState = {
      title: 'Do you want to delete?'
    };

    if (!this.roleTableObj) {
      this.toastr.warning('Please select a Item');
      return;
    }

    if (this.roleTableObj) {

      this.roleModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, class: 'modal-md' });

      this.roleModalRef.content.onClose.subscribe((res: any) => {
        if (res) {
          this.userRoleService.delete(this.roleTableObj.id).subscribe(
            {
              next: (res) => {

                if (res.info.success) {
                  this.toastr.success(res.info.message);
                  this.roleTableObj.draw();
                  this.selectedRoleData = null;
                  this.selectedRole = null;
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
