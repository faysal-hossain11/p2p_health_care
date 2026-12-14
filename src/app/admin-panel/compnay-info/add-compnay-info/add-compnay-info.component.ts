import { Component, EventEmitter, Input, Output } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { CompanyInfoService } from '../../_core/service/company-info.service';

@Component({
  selector: 'app-add-compnay-info',
  templateUrl: './add-compnay-info.component.html',
  styleUrl: './add-compnay-info.component.css'
})
export class AddCompnayInfoComponent {

  @Input() selectedCompanyInfo: any;
  @Output() basicOutput = new EventEmitter<any>();

  token: string | undefined;

  public companyInfoObject: any = {
    hotline: null,
    email: null,
    phone1: null,
    phone2: null,
    phone3: null,
    phone4: null,
    telPhone1: null,
    telPhone2: null,
    telPhone3: null,
    branchMsg: null,
    photo: null,
    whatsapp: null,
    address: null,
    facebookUrl: null,
    youtubeUrl: null,
    twitterUrl: null,
    linkedinUrl: null,
    pinterestUrl: null,
    instagramUrl: null,
    webisteUrl: null,
    isActive: null
  }

  public logoSrc: any;
  public imgSrc: any;
  isEdit: any = false;
  title: any = 'Add Company Info';

  public onClose: Subject<boolean> | undefined;

  constructor(
    private toastr: ToastrService,
    public companyInfoModalRef: BsModalRef,
    private companyInfoService: CompanyInfoService,
  ) { }

  ngOnInit(): void {

    this.onClose = new Subject();

    if (this.token && this.token == 'E') {
      if (this.selectedCompanyInfo && this.selectedCompanyInfo.id) {
        this.companyInfoObject = this.selectedCompanyInfo;
        this.isEdit = true;
        this.title = 'Edit Company Info';
      }
    }


  }

  public logoFileChangeEvent(event: any): void {
    let reader: any = new FileReader();
    if (event) {
      reader.readAsDataURL(event.target.files[0]);
      reader.onloadend = () => {
        let image = new Image();
        image.src = reader.result.toString();
        image.onload = () => {
          this.logoSrc = image.src;
          this.companyInfoObject.logo = this.logoSrc;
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
          this.companyInfoObject.photo = this.imgSrc;
        };
      };
    }
  }

  onSave() {

    // if (!this.companyInfoObject.deptId) {
    //   this.toastr.warning("Please Enter Department ID");
    //   return;
    // }

    if (!this.companyInfoObject.hotline) {
      this.toastr.warning("Please Enter company Info Name");
      return;
    }

    // this.companyInfoObject.logo = this.logoSrc ? this.logoSrc : null;
    this.companyInfoObject.photo = this.imgSrc ? this.imgSrc : null;

    // console.log(this.companyInfoObject);

    debugger;

    if (this.companyInfoObject && this.companyInfoObject.id) {
      this.update();
    } else {
      this.create();
    }
  }

  create() {
    this.companyInfoService.create(this.companyInfoObject).subscribe(
      {
        next: (res) => {
          // console.log('res', res);
          if (res.info.success) {

            this.toastr.success(res.info.message);
            // this.onClose.next(true);
            this.clearFiled();
            this.companyInfoModalRef.hide();

          } else {

          }
        }, error: (error) => {

        }



      });
  }

  update() {
    this.companyInfoService.update(this.companyInfoObject, this.selectedCompanyInfo.id).subscribe(
      {
        next: (res) => {
          if (res.info.success) {
            this.toastr.success(res.info.message);
            // this.onClose.next(true);
            this.clearFiled();
            this.companyInfoModalRef.hide();
          } else {

          }

        }, error: (error) => {
          // console.log('ERROR', error);
        }
      });
  }


  clearFiled() {
    this.companyInfoObject.hotline = null;
    this.companyInfoObject.email = null;
    this.companyInfoObject.phone1 = null;
    this.companyInfoObject.phone2 = null;
    this.companyInfoObject.phone3 = null;
    this.companyInfoObject.phone4 = null;
    this.companyInfoObject.telPhone1 = null;
    this.companyInfoObject.telPhone2 = null;
    this.companyInfoObject.telPhone3 = null;
    this.companyInfoObject.branchMsg = null;
    this.companyInfoObject.photo = null;
    this.companyInfoObject.whatsapp = null;
    this.companyInfoObject.address = null;
    this.companyInfoObject.facebookUrl = null;
    this.companyInfoObject.youtubeUrl = null;
    this.companyInfoObject.twitterUrl = null;
    this.companyInfoObject.linkedinUrl = null;
    this.companyInfoObject.pinterestUrl = null;
    this.companyInfoObject.instagramUrl = null;
    this.companyInfoObject.webisteUrl = null;
    this.companyInfoObject.isActive = null;
  }



}
