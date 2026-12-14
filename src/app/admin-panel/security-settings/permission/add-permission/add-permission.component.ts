import { Component, Input, OnInit, Output } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { FeaturesService } from '../../../_core/service/features.service';
import { UserRoleService } from '../../../_core/service/user-role.service';
import { UserService } from '../../../_core/service/user.service';
import { RolePermissionService } from '../../../_core/service/role-permission.service';
import { SweetToastService } from '../../../_core/service/sweet-toast.service';




@Component({
  selector: 'app-add-permission',
  templateUrl: './add-permission.component.html',
  styleUrls: ['./add-permission.component.css']
})
export class AddPermissionComponent implements OnInit {

  @Input() selectedPermission: any;


  token: string | undefined;
  featurelist:any;
  rolelist:any;
  userlist:any;
  featureList:any;

  public PermissionObject: any = {
    userId: null,
    roleId: null,
    roleName: null,
    features: [],
    permissionId:null
  }

  isEdit: any = false;
  title: any = 'Add Permission';

  onClose: any = new Subject();

  constructor(
    private toastr: SweetToastService,
    public permissionModalRef: BsModalRef,
    private featureService: FeaturesService,
    private roleService: UserRoleService,
    private userService: UserService,
    private rolePermissionService : RolePermissionService


  ) { }

  ngOnInit(): void {
    // console.log('TOKEN', this.token);
    if(this.token && this.token === 'A'){
      this.getFeaturelist();
    }
    
    this.getRoleList();
    this.getUserList();

    if(this.token && this.token === 'E') {
      // console.log('selected permission log in', this.selectedPermission)
      
      if(this.selectedPermission) {

        // this.PermissionObject = this.selectedPermission;
        // console.log("PERMISIION OBJ", this.PermissionObject);
        // console.log("Selected PER OBJ", this.selectedPermission);
        // this.PermissionObject.roleId = "R01";
        // console.log('PO',this.PermissionObject)
        // console.log('fet',this.featurelist)
        // this.featurelist = this.featureList;
        this.isEdit = true;
        this.title = 'Edit Permission'
      } else {
        // console.log('Error in Updating')
      }
    }
  }
  
  isFeatureSelected(feature: any): boolean {
    return this.PermissionObject.features.some((selectedFeature: any)=> 
    selectedFeature.featureId===feature.featureCode);
  }
  toggleFeatureSelection(feature: any, checked: boolean) {
    // console.log('CHECK', checked);
    if (!this.PermissionObject.features) {
        this.PermissionObject.features = []; // Initialize features as an empty array if it's undefined
    }

    if (checked) {
        // Add feature to the array if checked
        this.PermissionObject.features.push({ featureId: feature.featureCode, featureName: feature.featureName });
    } else {
        // Remove feature from the array if unchecked
        const index = this.PermissionObject.features.findIndex((f: any) => f.featureId === feature.featureCode);
        if (index !== -1) {
            this.PermissionObject.features.splice(index, 1);
        }
    }
}

//   toggleFeatureSelection(feature: any, checked: boolean) {
//     console.log('CHECK',checked)
//     if (!this.PermissionObject.featuresId) {
//       this.PermissionObject.featuresId = []; // Initialize featuresId as an empty array if it's undefined
//   }

//     if (checked) {
//         // Add featureId to the array if checked
//         // this.PermissionObject.featuresId.push(feature.featureCode);
//         this.PermissionObject.features.push({ featureId: feature.featureCode, featureName: feature.featureName });
       
//     } else {
//         // Remove featureId from the array if unchecked
//         const index = this.PermissionObject.featuresId.indexOf(feature.featureCode);
//         if (index !== -1) {
//             this.PermissionObject.featuresId.splice(index, 1);
//         }
//     }
// }
  getFeaturelist(){
    this.featureService.getFeatureGrid({}).subscribe(
      res => {
        this.featurelist = res.data.rows ? res.data.rows : [];
        // console.log('F.LIST',this.featurelist);
      }
      
    )
  }

  getRoleList() {
    this.roleService.getRoleGrid({}).subscribe(
      res => {
        this.rolelist = res.data.rows ? res.data.rows : [];
        // console.log('R.LIST', this.rolelist);
      }
    )
    
  }

  getUserList() {
    this.userService.getUserGrid({}).subscribe(
      res => {
        this.userlist = res.data.rows ? res.data.rows : [];
        // console.log('U.LIST', this.userlist);
      }
    )
  }

  onSave() {
    if(!this.PermissionObject.roleId) {
      this.toastr.warning("Please Select a Role");
      return;
    }
    if(!this.PermissionObject.permissionId) {
      this.toastr.warning ("Please Enter a Permission Id")
    }

    // console.log('PERMISSON',this.PermissionObject);
    
    if (this.PermissionObject && this.PermissionObject.permissionId && this.token && this.token === 'E') {
      this.update();
      
    }else {
      this.create();
    }
  }

  create() {
    if (!this.PermissionObject.roleId) {
      this.toastr.warning("Please Select a Role");
      return;
    }
    if (!this.PermissionObject.permissionId) {
      this.toastr.warning("Please Enter a Permission Id");
      return;
    }

    // Check if features is an array
    if (Array.isArray(this.PermissionObject.features)) {
      // Iterate over features array and create a rolePermission object for each feature
      this.PermissionObject.features.forEach((feature: any) => {
        const rolePermission = {
          roleId: this.PermissionObject.roleId,
          permissionId: this.PermissionObject.permissionId,
          featuresId: feature.featureId.trim(),
          featuresName: feature.featureName.trim(), // Assuming you want to trim the featureName as well
          activeStatus: this.PermissionObject.activeStatus ? 1 : 0
        };

        // Call the rolePermissionService.create() method for each rolePermission object
        this.rolePermissionService.create(rolePermission).subscribe(
          {
            next: (res) => {
              // console.log('res', res);
              if (res.info.success) {
                this.toastr.success(res.info.message);
                // Clear the form fields or reset the PermissionObject
                this.clearFiled();
                this.permissionModalRef.hide();
              } else {
                // Handle errors
              }
            },
            error: (error) => {
              // Handle errors
            }
          }
        );
      });
    } else {
      this.toastr.warning("Invalid features");
    }
  }
  update() {
   
    const permissionIdToUpdate = this.PermissionObject.permissionId;
  
    if (Array.isArray(this.PermissionObject.features)) {
      const newFeaturesToCreate = this.PermissionObject.features.filter((feature: any) => {
        return feature;
      });
  
      newFeaturesToCreate.forEach((feature: any) => {
        const rolePermission = {
          roleId: this.PermissionObject.roleId,
          permissionId: permissionIdToUpdate,
          featuresId: feature.featureId.trim(),
          featuresName: feature.featureName.trim(),
        };
  
        this.rolePermissionService.create(rolePermission).subscribe({
          next: (res) => {
            // console.log('res', res);
            if (res.info.success) {
              this.toastr.success(res.info.message);
              this.clearFiled();
              this.permissionModalRef.hide();
            } else {
              // Handle failure
            }
          },
          error: (error) => {
            // console.log('Error', error);
            // Handle error
          }
        });
      });
    } else {
      this.toastr.warning("Invalid features");
    }
  }

  // update() {
  //   const permissionIdToUpdate = this.PermissionObject.permissionId;

  //   if(Array.isArray(this.PermissionObject.features)) {
  //     const newFeaturesToCreate = this.PermissionObject.features.filter((feature:any)=>{
  //       return feature.checked; //only consider checked features
  //     });

  //     //collect Id's of unchecked features to be deleted

  //     const uncheckedFeaturesIdsToDelete = this.PermissionObject.features
  //     .filter((feature:any)=> !feature.checked)
  //     .map((feature: any)=> feature.featureId);

  //     //Create new role permision for the newly checked features

  //     newFeaturesToCreate.forEach((feature:any)=>{
  //       const rolePermission = {
  //         roleId: this.PermissionObject.roleId,
  //         permissionId: permissionIdToUpdate,
  //         featuresId: feature.featureId.trim(),
  //         featuresName: feature.featureName.trim(),
  //       };
  //       this.rolePermissionService.create(rolePermission).subscribe({
  //         next:(res) =>{
  //           console.log('res',res);
  //           if(res.info.success) {
  //             this.toastr.success(res.info.message);
  //             this.clearFiled();
  //             this.permissionModalRef.hide();
  //           }else{
  //             //handle failure
  //           }
  //         },
  //         error:  (error) =>{
  //           console.log('error', error);
  //         }
  //       })
  //     });

  //     //Delete role permission associated with unchecked features
  //     uncheckedFeaturesIdsToDelete.forEach((featureId: any)=>{
  //       this.rolePermissionService.delete(featureId).subscribe({
  //         next: (res)=> {
  //           console.log('res', res);
  //           if(res.info.success){
  //             this.toastr.success(res.info.message);
  //           }else{

  //           }
  //         },
  //         error: (error)=>{
  //           console.log('Error',error);
  //         }
  //       });
  //     });
  
      

  //   }
  // }


  // create() {
  //   this.rolePermissionService.create(this.PermissionObject).subscribe(
  //     {
  //       next: (res) => {
  //         console.log('res',res);
  //         if(res.info.success) {
  //           this.toastr.success(res.info.message);
  //           this.clearFiled();
  //           this.permissionModalRef.hide();
  //         } else {

  //         }
  //       }, error: (error)  => {

  //       }
  //     }
  //   );
  // }
 
  clearFiled() {
    this.PermissionObject.roleId = null;
    this.PermissionObject.roleName = null;
    this.PermissionObject.featureId = null;
    this.PermissionObject.permissionId = null;
  }

}
