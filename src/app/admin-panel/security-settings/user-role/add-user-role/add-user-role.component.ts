import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { UserRoleService } from '../../../_core/service/user-role.service';
import { SweetToastService } from '../../../_core/service/sweet-toast.service';

@Component({
  selector: 'app-add-user-role',
  templateUrl: './add-user-role.component.html',
  styleUrls: ['./add-user-role.component.css']
})
export class AddUserRoleComponent implements OnInit {
  token: string | undefined;
  selectedRole: any;

  public RoleObject: any = {
    roleId: null,
    roleName: null,
    activeStatus: 1
  }
  isEdit: any = false;
  title: any = 'Add User Role';

  public onClose: Subject<boolean> | undefined;

  constructor(
    private toastr: SweetToastService,
    public roleModalRef: BsModalRef,
    private userRoleService: UserRoleService
  ) { }

  ngOnInit(): void {
    this.onClose = new Subject();

    if (this.token && this.token == 'E') {
      if (this.selectedRole && this.selectedRole.id) {
        this.RoleObject = this.selectedRole;
        this.isEdit = true;
        this.title = 'Edit User Role';
      }
    }



  }
  create() {
    this.userRoleService.create(this.RoleObject).subscribe(
      {

        next: (res) => {

          // console.log('res', res);

          if (res.info.success) {

            this.toastr.success(res.info.message);

            this.clearFiled();
            this.roleModalRef.hide();
          } else {
          }
        }, error: (error) => {
        }
      });

  }


  onSave() {
    if (!this.RoleObject.roleId || !this.RoleObject.roleName) {
      this.toastr.warning('Please Enter Required data');
      return;
    }

    if (this.RoleObject && this.RoleObject.id) {
      this.update();
    } else {
      this.create();
    }
  }


  update() {
    this.userRoleService.update(this.RoleObject, this.RoleObject.id).subscribe({
      next: (res) => {
        if (res.info.success) {
          this.toastr.success(res.info.message);
          this.clearFiled();
          this.onClose?.next(true);
          this.roleModalRef.hide();
        }
      },
      error: (error) => {
        console.error('Update error', error);
      }
    });
  }



  clearFiled() {
    this.RoleObject.roleId = null;
    this.RoleObject.roleName = null;
    this.RoleObject.activeStatus = 1;
  }

}
