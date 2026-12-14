import { Component, Input, OnInit, Output } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { FormBuilder, FormGroup,FormControl } from '@angular/forms';
import { FeatureModel } from '../../../_core/models/features.model';
import { FeaturesService } from '../../../_core/service/features.service';
import { UserModel } from '../../../_core/models/user.model';
import { CompanyService } from '../../../../service/company.service';
import { SweetToastService } from '../../../_core/service/sweet-toast.service';
@Component({
  selector: 'app-add-feature',
  templateUrl: './add-feature.component.html',
  styleUrls: ['./add-feature.component.css']
})
export class AddFeatureComponent implements OnInit {
  public form!: FormGroup;

  @Input() selectedFeature: any;
  featureType:any;

  token:  string | undefined;
  // public FeatureObject = new FeatureModel();
   public FeatureObject: any = {
    featureCode: null,
    featureName: null,
    featureType: null,
    featureModule: null,
    featureLink: null,
    activeStatus: null
  }



  isEdit: any = false;
  title: any = 'Add Feature';

  public onClose: Subject <boolean> | undefined;
  userObject: UserModel = new UserModel;

  constructor(
    private toastr: SweetToastService,
    private formBuilder: FormBuilder,
    public featuresModalRef: BsModalRef,
    private featureService: FeaturesService,
    private companyService: CompanyService
  ) { }

  ngOnInit(): void {
    this.getFeatureType();
    this.createAddForm();
    this.onClose = new Subject();
    
    if (this.selectedFeature) {
      this.FeatureObject =this.selectedFeature;
    }else {
      
    }
   
  }

  createAddForm() {
    this.form = new FormGroup({
      featureCode: new FormControl(null),
      featureName: new FormControl(null),
      featureType: new FormControl(null),
      featureModule: new FormControl(null),
      featureLink: new FormControl(null),
      activeStatus: new FormControl(null),
    });
  }

  onSave() {
    if (this.form.invalid) {
      // Form is invalid, handle accordingly
      this.toastr.warning('Please fill all required fields.');
      return;
    }

    // Form is valid, proceed with saving
    // console.log(this.form.value);
    if (this.FeatureObject && this.FeatureObject.id) {
      
    } else {
      this.create();
    }
}
// create() {
//   // Assign form values to FeatureObject
//   this.FeatureObject.featureCode = this.form.get('featureCode')?.value;
//   this.FeatureObject.featureName = this.form.get('featureName')?.value;
//   this.FeatureObject.featureType = this.form.get('featureType')?.value;
//   this.FeatureObject.featureModule = this.form.get('featureModule')?.value;
//   this.FeatureObject.featureLink = this.form.get('featureLink')?.value;
//   this.FeatureObject.activeStatus = this.form.get('activeStatus')?.value;

//   console.log('FeatureObject:', this.FeatureObject); // Log the FeatureObject before sending the request
//   this.featureService.create(this.FeatureObject).subscribe(
//     {
//       next: (res)=> {
//         console.log("Response from server", res);
//         if (res.info.success) {
//           this.toastr.success(res.info.message);
//           this.onClose?.next(true);
//           this.clearFiled();
//           this.featuresModalRef.hide();
//         } else {
//           // Handle unsuccessful response if needed
//         }
//       }, 
//       error: (error) => {
//         console.log('ERROR', error);
//       }
//     }
//   );
// }

create() {
  this.featureService.create(this.form.value).subscribe(
    {
      next: (res)=> {
        // console.log("Response from server", res);
        if (res.info.success) {
          this.toastr.success(res.info.message);
          this.onClose?.next(true);
          this.clearFiled();
          this.featuresModalRef.hide();
        } else {


        }
      }, error: (error) => {
        // console.log('ERROR',error);
      }
    }
  )
}

clearFiled() {
  this.FeatureObject = new FeatureModel();
}

getFeatureType() {
  this.companyService.getFetureType().subscribe(
    (res: any) => {
      this.featureType = res.data ? res.data : [];
      // console.log('Feature Type List', this.featureType);
    }
  )
}

}
