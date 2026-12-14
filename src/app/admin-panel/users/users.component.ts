import { Component, OnInit } from '@angular/core';
import $ from 'jquery';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { DepartmentService } from '../_core/service/department.service';
import { CustomizeCookieService } from '../../service/customize-cookie.service';
import { SweetToastService } from '../_core/service/sweet-toast.service';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { UserModalComponent } from './user-modal/user-modal.component';
import { UserService } from '../_core/service/user.service';
import 'datatables.net';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class UsersComponent implements OnInit {

  userTable: any;
  userTableObj: any;
  dataParam: any = {};
  departmentbsModalRef: BsModalRef | undefined;
  userObj: any;

  selectedUser: any;
  selectedIndex: any;

  userObject: any;


  selectedDepartment: any;

  accessToken: any;


  constructor(
    private toastr: SweetToastService,
    private modalService: BsModalService,
    private userService: UserService,
    private cookie: CustomizeCookieService,
  ) { }

  ngOnInit(): void {

    let tokenInf: any = localStorage.getItem('tokenInfo');

    this.accessToken = this.cookie.get('accessToken');

    const tokenInfo = JSON.parse(tokenInf);

    if (tokenInfo && tokenInfo.accessToken) {
      this.accessToken = tokenInfo.accessToken;
    }

    this.doctorsTableGrid();
  }

  doctorsTableGrid() {

    let that = this;
    this.userTable = $('#userTable');
    ($.fn as any).dataTable.ext.errMode = 'none';
    this.userTableObj = this.userTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: {
        url: this.userService.findUserDataTableUrl(),
        type: 'GET',
        data: function (sendData: any) {
          sendData.dataParam = null;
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
          title: 'User ID',
          data: 'userId',
          name: 'deptId',
        },
        {
          title: 'User Name',
          data: 'userName',
          name: 'userName',
        },

        {
          title: 'Full Name',
          data: 'fullName',
          name: 'fullName',
        },
        {
          title: 'User Role',
          data: 'userJobTitle',
          name: 'userJobTitle',
        },

      ],
      responsive: true,
      select: true,
      autoWidth: true,
    
      rowCallback: (row: Node, data: any[] | object) => {
        $(row).off('click').on('click', () => {

          $(this.userTable).find('tr.selected').removeClass('selected');

          $(row).addClass('selected');

          this.selecDataRow(data);
        });

        return row;
      }
    });
  }

  selecDataRow(selectData: any) {
    this.selectedUser = selectData;
  }

  addUserModal(): void {
    const initialState = {
      title: "Add User",
      selectedUser: null
    };
    this.departmentbsModalRef = this.modalService.show(UserModalComponent, { class: 'modal-lg', initialState });
    this.departmentbsModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          // this.departmentTableObj.draw();
        }
      }
    )
  }


  editUserModal(): void {

    if (!this.selectedUser) {
      this.toastr.warning('Please select a user');
      return;
    }


    const initialState = {
      title: "Update User",
      selectedUser: this.selectedUser

    };
    this.departmentbsModalRef = this.modalService.show(UserModalComponent, { class: 'modal-lg', initialState });
    this.departmentbsModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {

          //this.getDepartmentList();
          this.userObj = null;
          this.selectedDepartment = null;
          this.selectedIndex = null;

          this.userTableObj.draw();

        }
      }
    )
  }


  
  deleteUser() {

    const initialState = {
      title: 'Do you want to delete',
    };

    if (!this.selectedUser) {
      this.toastr.warning('Please select a user');
      return;
    }

    if (this.selectedUser) {

      this.departmentbsModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, class: 'modal-md' });

      this.departmentbsModalRef.content.onClose.subscribe((res: any) => {
        if (res) {
          this.userService.delete(this.selectedUser.id).subscribe(
            {
              next: (res) => {

                if (res.info.success) {

                  this.toastr.success("this is calling onClose", res.info.message);

                  this.userTableObj.draw();
                  this.userObject = null;
                  this.selectedUser = null;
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
