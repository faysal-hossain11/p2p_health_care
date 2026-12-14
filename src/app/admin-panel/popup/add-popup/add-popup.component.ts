import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { PopupService } from '../../_core/service/popup.service';
import { SweetToastService } from '../../_core/service/sweet-toast.service';

@Component({
  selector: 'app-add-popup',
  templateUrl: './add-popup.component.html',
  styleUrls: ['./add-popup.component.css']
})
export class AddPopupComponent implements OnInit {


  token: string | undefined;
  selectedPopup: any;
  showWebsiteLink: boolean = false;

  public popupObject: any = {
    photo: null,
    isActive: 1,
  }

  public logoSrc: any;
  public imgSrc: any;
  isEdit: any = false;
  title: any = 'Add Popup';

  // public onClose: Subject<boolean> | undefined;

  onClose: any = new Subject();

  constructor(
    private toastr: SweetToastService,
    public popupModalRef: BsModalRef,
    private popupService: PopupService

  ) { }

  ngOnInit(): void {
    this.onClose = new Subject();

    if (this.token && this.token == 'E') {
      if (this.selectedPopup && this.selectedPopup.id) {
        this.popupObject = this.selectedPopup;
        this.isEdit = true;
        this.title = 'Edit Popup';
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
          this.popupObject.photo = this.imgSrc;
        };
      };
    }
  }

  onSave() {

    if (!this.popupObject.photo) {
      //alert()
      this.toastr.warning('Please Enter Required data');
      return;
    }

    if (!this.popupObject.photo || !this.popupObject.photo.startsWith('data:image')) {
      delete this.popupObject.photo;
    }

    if (this.popupObject && this.popupObject.id) {
      this.update();
    } else {
      this.create();
    }
  }

  create() {
    this.popupService.create(this.popupObject).subscribe(
      {

        next: (res) => {

          if (res.info.success) {

            this.toastr.success(res.info.message);
            this.onClose.next(true);
            this.clearFiled();
            this.popupModalRef.hide();
          } else {

            this.toastr.warning(res.message);
          }
        }, error: (error) => {
          // console.log(error);
          this.toastr.warning('service endpoint is not available', error);
        }
      });

  }

  update() {

    this.popupService.update(this.popupObject, this.selectedPopup.id).subscribe(
      {

        next: (res) => {
          if (res.info.success) {
            this.toastr.success(res.info.message);
            this.onClose.next(true);
            this.clearFiled();
            this.popupModalRef.hide();
          }
          else {
            // console.log("response was not successful", res);
            this.toastr.warning(res.message);
          }
        },
        error: (error) => {
          // console.log(error);

        }
      });
  }


  clearFiled() {
    this.popupObject.photo = null;
    this.popupObject.isActive = 1;
  }

}
