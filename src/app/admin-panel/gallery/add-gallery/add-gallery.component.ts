import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { SweetToastService } from '../../_core/service/sweet-toast.service';
import { Subject } from 'rxjs';
import { GallaryService } from '../../_core/service/gallary.service';

@Component({
  selector: 'app-add-gallery',
  templateUrl: './add-gallery.component.html',
  styleUrls: ['./add-gallery.component.css']
})
export class AddGalleryComponent implements OnInit {
  onClose: any = new Subject();
  selectedMedia: any;

  public logoSrc: any;
  public imgSrc: any;
  isEdit: any = false;
  title: any = 'Add Gallary';
  token: string | undefined;

  isPhoto: Boolean = true;

  // public onClose: Subject<boolean> | undefined;

  gallaryObject: any = {
    mediaType: null,
    mediaTitle: null,
    photo: null,
    video: null,
    isYoutube: false,
    activeStatus: 1
  };

  typeList: any = [
    { id: 1, mediaType: 'photo', mediaDesc: 'Photo' },
    { id: 2, mediaType: 'video', mediaDesc: 'Video' }
  ]

  selectedType: any;
  videolink:  string | undefined | null = null;

  constructor(
    private toastr: SweetToastService,
    public galleryModalRef: BsModalRef,
    private gallaryService: GallaryService
  ) { }

  ngOnInit(): void {
    this.onClose = new Subject();
    if (this.token && this.token == 'E') {
      if (this.selectedMedia && this.selectedMedia.id) {
        this.gallaryObject = this.selectedMedia;
        this.isEdit = true;
        this.title = 'Edit Gallary';

        this.selectedType = this.typeList.filter((elm: any) => { return elm.mediaType === this.selectedMedia.mediaType })[0]
        if (this.selectedType.mediaType == 'video') {
          this.isPhoto = false;
        } else {
          this.isPhoto = true
        }

      }
    } else {
      this.selectedType = this.typeList[0];
      if (this.selectedType.mediaType == 'video') {
        this.isPhoto = false;
      } else {
        this.isPhoto = true
      }
    }
  }

  changeType() {
    // console.log(this.selectedType);
    this.gallaryObject.mediaType = this.selectedType.mediaType;
    if (this.selectedType.mediaType == 'video') {
      this.isPhoto = false;
    } else {
      this.isPhoto = true
    }
  }

  checkYoutube(e: any) {
    if (e.target.checked) {
      this.gallaryObject.isYoutube = true;
    } else {
      this.gallaryObject.isYoutube = false;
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
          this.gallaryObject.photo = this.imgSrc;
        };
      };
    }
  }

  public addLink(): void {
    if (this.videolink) {
      const thumb = this.getThumbByLink(this.videolink, 'v');
      const url = 'http://img.youtube.com/vi/' + thumb + '/default.jpg';
      this.videolink = this.videolink.replace('watch?v=', 'embed/');
      // console.log(this.videolink);
    } else {
      alert('Link Not Found')
    }
  }

  public getThumbByLink(url: any, name: any): any {
    name = name.replace(/[\[]/, "\\[").replace(/[\]]/, "\\]");
    let regex = new RegExp("[\\?&]" + name + "=([^&#]*)");
    let results = regex.exec(url);
    return results === null ? "" : decodeURIComponent(results[1].replace(/\+/g, " "));
  }


  videoSrc: string | null | undefined= null;
  videoChangeEvent(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();

      reader.onload = () => {
        this.videoSrc = reader?.result?.toString();
        this.videolink = reader?.result?.toString();

        // console.log("this.videolink:: ", this.videolink)
      };

      reader.readAsDataURL(file);  // Reads the file as a Data URL (Base64)
    }
  }

  onSave() {

    if (!this.gallaryObject.mediaTitle) {
      this.toastr.warning("Please Enter Title");
      return;
    }

    if(this.selectedType.mediaType == 'photo'){
      this.gallaryObject.photo = this.imgSrc;
    }

    if(this.selectedType.mediaType == 'video'){
      this.gallaryObject.video = this.videolink;
    }

    // console.log(this.gallaryObject);

    // this.gallaryObject.photo = this.imgSrc;
    // this.gallaryObject.video = this.imgSrc;

    // console.log(this.gallaryObject);

    if (this.gallaryObject && this.gallaryObject.id) {
      this.update();
    } else {
      this.create();
    }

  }

  create() {
    this.gallaryObject.mediaType = this.selectedType.mediaType;
    this.gallaryService.create(this.gallaryObject).subscribe(
      {
        next:(res) => {
          // console.log('res',res);
          if (res.info.success) {
            this.toastr.success(res.info.message);
            this.onClose.next(true);
            this.galleryModalRef.hide();
          } else {
            this.onClose.next(false);
          } 
        }, 
        error:(error) => {
          // console.log('Gallery creating failed', error);
        }

        });
  }

  update() {
    this.gallaryObject.mediaType = this.selectedType.mediaType;
    this.gallaryService.update(this.gallaryObject, this.gallaryObject.id).subscribe(
      {
        next:(res) => {
          if (res.info.success) {
            this.toastr.success(res.info.message);
            this.onClose.next(true);
            this.galleryModalRef.hide();
          } else {
            this.onClose.next(false);
          }
        }, error:(error) => {
          // console.log('Gallery updating failed', error);
        }
      });
  }


}
