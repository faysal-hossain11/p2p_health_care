import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { SweetToastService } from '../../_core/service/sweet-toast.service';
import { BannerService } from '../../_core/service/banner.service';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-add-banner',
  templateUrl: './add-banner.component.html',
  styleUrls: ['./add-banner.component.css']
})
export class AddBannerComponent implements OnInit {

  token: string | undefined;
  selectedBanner: any;
  showWebsiteLink: boolean = false;

  public bannerObject: any = {
    bannerTitle: null,
    subTitle: null,
    shortDesc: null,
    photo: null,
    imageAltText: null,
    order: null,
    isActive: 1,
  }

  public logoSrc: any;
  public imgSrc: any;
  isEdit: any = false;
  title: any = 'Add Banner';

  // public onClose: Subject<boolean> | undefined;

  onClose: any = new Subject();

  constructor(
    private toastr: SweetToastService,
    public bannerModalRef: BsModalRef,
    private bannerService: BannerService,

  ) { }

  ngOnInit(): void {
    this.onClose = new Subject();

    if (this.token && this.token == 'E') {
      if (this.selectedBanner && this.selectedBanner.id) {
        this.bannerObject = this.selectedBanner;
        this.isEdit = true;
        this.title = 'Edit Banner';
      }
    }
  }


  public fileChangeEvent(event: any): void {
    const reader: any = new FileReader();
    if (event) {
      reader.readAsDataURL(event.target.files[0]);
      reader.onloadend = () => {
        const image = new Image();
        image.src = reader.result.toString();
        image.onload = () => {
          this.imgSrc = image.src;
          this.bannerObject.photo = this.imgSrc;
        };
      };
    }
  }

  onSave() {

    if (!this.bannerObject.photo) {
     //alert()
      this.toastr.warning('Please Enter Required data');
      return;
    }

    if (!this.bannerObject.photo || !this.bannerObject.photo.startsWith('data:image')) {
      delete this.bannerObject.photo;
    }

    if (this.bannerObject && this.bannerObject.id) {
      this.update();
    } else {
      this.create();
    }
  }

  create() {
      this.bannerService.create(this.bannerObject).subscribe(
        {
          
          next:(res) => {

          if (res.info.success) {

            this.toastr.success(res.info.message);
            this.onClose.next(true);
              this.clearFiled();
              this.bannerModalRef.hide();
          } else {
 
           this.toastr.warning(res.message);
          }
        }, error:(error) => {
         // console.log(error);
         this.toastr.warning('service endpoint is not available');
        }
      });

  }

  

  update() {

    this.bannerService.update(this.bannerObject, this.selectedBanner.id).subscribe(
      {
        
        next:(res) => {
        if (res.info.success)  {
          this.toastr.success(res.info.message);
          this.onClose.next(true);
            this.clearFiled();
            this.bannerModalRef.hide();
        }
        else {
          // console.log("response was not successful", res);
          this.toastr.warning(res.message);
        }
      },
      error:(error) => {
        // console.log(error);

      }
    });
  }


  clearFiled() {
    this.bannerObject.bannerTitle = null;
    this.bannerObject.order = null;
    this.bannerObject.subTitle = null;
    this.bannerObject.shortDesc = null;
    this.bannerObject.photo = null;
    this.bannerObject.imageAltText = null;
    this.bannerObject.isActive = 1;
  }
}
