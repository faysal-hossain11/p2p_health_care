import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject, map } from 'rxjs';
import { UserService } from '../../_core/service/user.service';
import { UserModel } from '../../_core/models/user.model';
import { FormBuilder, FormGroup, Validators,FormControl, AbstractControl, ValidatorFn, ValidationErrors } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { UserRoleService } from '../../_core/service/user-role.service';
import { SweetToastService } from '../../_core/service/sweet-toast.service';
@Component({
  selector: 'app-user-modal',
  templateUrl: './user-modal.component.html',
  styleUrls: ['./user-modal.component.css']
})
export class UserModalComponent implements OnInit {
  public form!: FormGroup;
  @Input() selectedUser: any;
  @Output() basicOutput = new EventEmitter<any>();

  rolelist:any;


  public onClose!: Subject<boolean>;

  public userObject = new UserModel();
  
  // public userObject: any = {
  //   userId: null,
  //   userName: null,
  //   fullName: null,
  //   userEmail: null,
  //   userJobTitle: null,
  //   logo: null,
  //   photo: null,
  //   activeStatus: null
  // }

  public logoSrc: any;
  public imgSrc: any;
  isEdit: any = false;
  title: any;
  userlist:any;

  constructor(
    private toastr: SweetToastService,
    public userbsModalRef: BsModalRef,
    private userService: UserService,
    private roleService: UserRoleService
  ) {
  

   }

  // validateEmail() {
    
  //   // Trigger email validation on change
  //   this.userForm.get('userEmail')!.updateValueAndValidity();
  // }


  ngOnInit(): void {
    this.createAddForm();
    // this.getUserId();
    this.getRoleList();


    this.onClose = new Subject();

    
  
      if (this.selectedUser) {
        this.userObject = this.selectedUser;
       
        }else{
          this.userObject = new UserModel();
         }



  }

  // getUserId(){
  //   this.userService.getUserGrid({}).subscribe(
  //     res => {
  //       this.userlist = res.data.rows ? res.data.rows :[];
  //       console.log(this.userlist);

  //     }
  //   )
  // }

  createAddForm() {
  
    this.form = new FormGroup({
      userId: new FormControl (null, Validators.required),
      userName: new FormControl(null, [Validators.required, Validators.minLength(3)], [this.userNameTakenValidator.bind(this)]),
      fullName: new FormControl (null),
      email: new FormControl(null, [Validators.email, Validators.pattern("^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}$")]),
      password: new FormControl(null, [Validators.minLength(6), Validators.required]),
      confirmPassword: new FormControl(null, [Validators.required]),
      activeStatus: new FormControl(null),
      userJobTitle: new FormControl(null),
    }, 
    { validators: this.passwordMatchValidator});
  }

  checkValidation(inputField:any) {
    return (this.form.get(inputField)?.invalid && (this.form.get(inputField)?.dirty || this.form.get(inputField)?.touched));
  }


  errorCheck(fieldName:any, validationName:any) {
    return this.form.controls[fieldName].errors?.[validationName];

  }
  // Custom validator for password match
passwordMatchValidator(control: AbstractControl): { [key: string]: any } | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  if (password !== confirmPassword) {
    control.get('confirmPassword')?.setErrors({ 'mismatch': true });
    return { 'mismatch': true };
  } else {
    control.get('confirmPassword')?.setErrors(null);
  }

  return null;
}




userNameTakenValidator(control: AbstractControl): Promise<ValidationErrors | null> {
  const userName = control.value;

  return firstValueFrom(this.userService.checkUserName(userName)).then(
    (res) => {
      if (res) {
        // Username exists, return an error
        return { userNameTaken: true };
      } else {
        // Username is available
        return null;
      }
    },
    (error) => {
      console.error('An error occurred while checking the username', error);
      return null;
    }
  );
}

// validateUsernameNotTaken(control: AbstractControl) {
//   return this.checkUsernameNotTaken(control.value).pipe(
//     map(res => {
//       return res ? null : { usernameTaken: true };
//     })
//   );
// }

// checkUsernameNotTaken(username: string) {
//   return this.userService.checkUserName({}).pipe(
//     map((usernameList: Array<any>) => {
//       if (Array.isArray(usernameList)) {
//         return usernameList.filter(user => user.userName === username);
//       } else {
//         return [];
//       }
//     }),
//     map(users => !users.length)
//   );
// }

//  // Custom validator for user name taken
//  userNameTakenValidator(userlist: any): ValidatorFn {
//   return (control: AbstractControl): { [key: string]: any } | null => {
//     const userName = control.value;
//     const user = userlist.find((u: any) => u.userName === userName);

//     return user ? { 'userNameTaken': true } : null;
//   };
// }

// // Custom validator for user name taken
// userNameTaken(): ValidatorFn {
//   return this.userNameTakenValidator(this.userlist);
// }



  public logoFileChangeEvent(event: any): void {
    let reader: any = new FileReader();
    if (event) {
      reader.readAsDataURL(event.target.files[0]);
      reader.onloadend = () => {
        let image = new Image();
        image.src = reader.result.toString();
        image.onload = () => {
          this.logoSrc = image.src;
          this.userObject.logo = this.logoSrc;
        };
      };
    }
  }

  public fileChangeEvent(event: any): void {
    let reader: any = new FileReader();
    if (event) {
      reader.readAsDataURL(event.target.files[0]);
      reader.onloadend = () => {
        let image = new Image();
        image.src = reader.result.toString();
        image.onload = () => {
          this.imgSrc = image.src;
          this.userObject.photo = this.imgSrc;
        };
      };
    }
  }
  onSave() {

    if (!this.userObject.userId) {
      this.toastr.warning("Please Enter User ID");
      return;
    }

    if (!this.userObject.userName) {
      this.toastr.warning("Please Enter User Name");
      return;
    }

    this.userObject.logo = this.logoSrc ? this.logoSrc : null;
    this.userObject.photo = this.imgSrc ? this.imgSrc : null;

   // console.log(this.form);

    if (this.userObject && this.userObject.id) {
      this.update();
    } else {
      this.create();
    }
  }

  getRoleList() {
    this.roleService.getRoleGrid({}).subscribe(
      res=> {
        this.rolelist = res.data.rows ? res.data.rows : [];
        // console.log('R.List', this.rolelist);
      }
    )
  }

  create() {
    this.userService.create(this.userObject).subscribe(
      {
        next: (res) => {
          // console.log('res',res);
          if(res.info.success) {

            this.toastr.success(res.info.message);
             this.onClose.next(true);
            this.clearFiled();
            this.userbsModalRef.hide();

          } else {

          }
        }, error: (error) => {

        }
       
      
    
      });
  }

  update() {
    this.userService.update(this.userObject, this.userObject.id).subscribe(
      {
        next:(res) => {
          if(res.info.success) {
            this.toastr.success(res.info.message);
             this.onClose.next(true);
            this.clearFiled();
            this.userbsModalRef.hide();
          } else {

          }

        }, error: (error) => {
          // console.log('ERROR',error);
        }     
  });
}


  clearFiled() {
    this.userObject = new UserModel();
  }



  
}
