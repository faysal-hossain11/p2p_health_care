import { Component, OnInit } from '@angular/core';
import { LookupService } from '../../_core/service/lookup.service';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddPermissionComponent } from './add-permission/add-permission.component';
import { RolePermissionService } from '../../_core/service/role-permission.service';
import { UserRoleService } from '../../_core/service/user-role.service';
import { FeaturesService } from '../../_core/service/features.service';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { SweetToastService } from '../../_core/service/sweet-toast.service';




@Component({
  selector: 'app-permission',
  templateUrl: './permission.component.html',
  styleUrls: ['./permission.component.css']
})
export class PermissionComponent implements OnInit {

  permissionTable:any;
  permissionTableObj:any;
  accessToken: any;
  permissionModalRef: BsModalRef | undefined;
  rolelist:any = [];
  selectedPermission: any;
  permissionObj: any;
  featurelist:any = [];

  constructor(
    private lookupService: LookupService,
    private modalService: BsModalService,
    private rolePermissionService: RolePermissionService,
    private roleService: UserRoleService,
    private toastr: SweetToastService,
    private featureService : FeaturesService
  ) { }

  ngOnInit(): void {
    this.permissionTableGrid();
    this.getRoleList();
    this.getFeaturelist();
  }

  permissionTableGrid() {
    let that = this;
    this.permissionTable = $('#permissionTable');
    ($.fn as any).dataTable.ext.errMode = 'none';
    this.permissionTableObj = this.permissionTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: {
        url: this.rolePermissionService.getDateTableUrl(),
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
          title: 'Permission ID',
          data: 'permissionId',
          name: 'permissionId',
          visible: false
        },
        {
          title: 'Role ID',
          data:  'roleId',
          name: 'roleId',
          visible: false,
          render: (data: any, row: any) => {
            const role = this.rolelist.find((item: any) => item.roleId == data);
            return role.roleName
          }
        },
        {
          title: 'Feature ID',
          data: 'featuresId',
          name: 'featuresId',
          visible:true
        },
        {
          title: 'Feature Name',
          data: 'featuresName',
          name: 'featuresName',
          visible: true
        }
      ],
      rowGroup: {
        startRender: function(rows: any, group: any) {
          if (group == rows.data()[0].roleId){
            const RoleName = that.rolelist.find((item:any)=> item.roleId == rows.data()[0].roleId);
            return '<div>  Role Name :: '+RoleName.roleName+' </div>' ;
        }

        return '<div></div>';
      },
      dataSrc: ['permissionId','roleId']

      },
      responsive: true,
      select: true,
      autoWidth: true,
      rowCallback: (row: Node, data: any[] | Object) => {
        $('td', row).bind('click', () => {
          that.selectedDataRow(data);
        });
        return row;
      }
    });
  }

  selectedDataRow(getVal: any) {
    this.selectedPermission = getVal;
    this.findByGrant();
  }
  findByName(){
    const reqObj = {roleId: this.selectedPermission.roleId};
    this.rolePermissionService.getByName(reqObj).subscribe(
      res=> {
        // console.log('find by name',res);
        this.permissionObj = res.data ? res.data : {};
      }
    )
  }

  findByGrant(){ 
    const reqObj = {roleId: this.selectedPermission.roleId};
    this.rolePermissionService.getByGrant(reqObj).subscribe(
      res => {
        // console.log('FIND BY GRANT', res);
        this.permissionObj = res ? res : {};
        // console.log('permissionOBJ', this.permissionObj);
      }
    )

  }

  findById() {
    const reqObj ={ id: this.selectedPermission.id};
    this.rolePermissionService.getById(reqObj).subscribe(
      res=> {
        // console.log('find by id',res);
        this.permissionObj = res.data ? res.data : {};
      }
    )
  }
  
  addUserModal(): void {
    const initialState = {
      token: 'A'
    };
    this.permissionModalRef = this.modalService.show(AddPermissionComponent, { class: 'modal-lg', initialState } );
    this.permissionModalRef.content.onClose.subscribe(
      (res:any) => {
        if (res) {
          this.permissionTableObj.draw();
        }

      }
    )
    
  }
  // editUserModal(): void {
  //   console.log('Selected Permission:', this.permissionObj);
  //   if (!this.permissionObj) {
  //     this.toastr.warning('Please Select a Permission')
  //     return;

  //   }
  //   const arr: any = []
  //   this.permissionObj.forEach((feature: any)  => {
  //     // arr.push ({
  //     //   featureCode : feature.featuresId,
  //     //   featureName : feature.featuresName,
  //     //   checked :     true
  //     // })

  //     // F1 

  //     // RoleId

  //     this.featurelist.find((fetItem:any) => {
  //       if(feature.featuresId == fetItem.featureCode){
  //         fetItem.checked=true;
  //         console.log("fetItem.checked", fetItem)
  //       }
  //     })
  //   });


  //   console.log("arr", this.featurelist);

  //   // this.featurelist[0].checked = true;

  //   const initialState = {
  //     selectedPermission: this.permissionObj,
  //     PermissionObject: {
  //       roleId: this.permissionObj[0].roleId,
  //       permissionId: this.permissionObj[0].permissionId,
  //     },
  //     featurelist: this.featurelist,
  //     token: 'E'
  //   };

  //   console.log("PermissionObject", initialState.PermissionObject.roleId)
  //   this.permissionModalRef= this.modalService.show(AddPermissionComponent, {class:'modal-lg', initialState});
  //   this.permissionModalRef.content.onClose.subscribe(
  //     (res: any) => {
  //       if (res) {
  //         this.permissionTableObj.draw();
  //       }
  //     }
  //   )
    
  // }
  editUserModal(): void {
    // console.log('Selected Permission:', this.permissionObj);
    if (!this.permissionObj) {
      this.toastr.warning('Please Select a Permission')
      return;
    }

    this.permissionObj.forEach((feature:any) => {
      this.featurelist.find((fetItem:any) => {
        if(feature.featuresId == fetItem.featureCode){
          fetItem.checked=true;
          // console.log("fetItem.checked", fetItem)
        }
      })

    })

      
    

    const initialState = {
      selectedPermission: this.permissionObj,
      PermissionObject: {
        roleId: this.permissionObj[0].roleId,
        permissionId: this.permissionObj[0].permissionId,

      },
      featurelist: this.featurelist,
      
      
      token: 'E'
    };
    
    
    

    this.permissionModalRef = this.modalService.show(AddPermissionComponent, { class: 'modal-lg', initialState });

    this.permissionModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.permissionTableObj.draw();
        }
      }
    );
}



  deleteUser() {

    const initialState = {
      title: 'Do you want to delete?'
    };

    if(!this.permissionObj) {
      this.toastr.warning('Please Select a Item');
      return;
    }

    if(this.permissionObj) {
      this.permissionModalRef = this.modalService.show(ConfirmationDialogComponent,{initialState, class: 'modal-lg'});

      this.permissionModalRef.content.onClose.subscribe((res :any)=>{
        if(res){
        
          this.rolePermissionService.delete(this.selectedPermission.id).subscribe(
            
            {
              next:(res) => {
                if (res.info.success) {
                  this.toastr.success(res.info.message);
                  this.permissionTableObj.draw();
                  this.permissionObj = null;
                  this.selectedPermission= null;
                }else {
                  this.toastr.error("response was not successful", res);
                }
              }, error:(error) => {
                this.toastr.error(res.message);
              }
            }
          );
        }
      })
    }
    
  }
  getRoleList() {
    this.roleService.getRoleGrid({}).subscribe(
      res => {
        this.rolelist = res.data.rows ? res.data.rows : [];
        // console.log('R.LIST', this.rolelist);
      }
    )
    
  }
  getFeaturelist(){
    this.featureService.getFeatureGrid({}).subscribe(
      res => {
        this.featurelist = res.data.rows ? res.data.rows : [];
        // console.log('F.LIST',this.featurelist);
      }
      
    )
  }
}
