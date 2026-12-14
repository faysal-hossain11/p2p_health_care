import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { LocalManagementService } from '../../_core/service/local-management.service';
import { SweetToastService } from '../../_core/service/sweet-toast.service';

@Component({
  selector: 'app-add-local-management',
  templateUrl: './add-local-management.component.html',
  styleUrls: ['./add-local-management.component.css']
})
export class AddLocalManagementComponent implements OnInit {


  token: string | undefined;
  selectedLocalManagement: any;
  showWebsiteLink: boolean = false;

  public localManagementObject: any = {
    name: null,
    designation: null,
    photo: null,
    description: null,
    order: null,
    isActive: 1,
  }

  public logoSrc: any;
  public imgSrc: any;
  isEdit: any = false;
  title: any = 'Add Local Management';
  onClose: any = new Subject();

  constructor(
    private toastr: SweetToastService,
    private localManagementService: LocalManagementService,
    public localManagementModalRef: BsModalRef

  ) { }

  ngOnInit(): void {

    this.onClose = new Subject();
    // console.log(this.selectedLocalManagement);

    if (this.token && this.token == 'E') {
      if (this.selectedLocalManagement && this.selectedLocalManagement.id) {
        this.localManagementObject = this.selectedLocalManagement;
        this.isEdit = true;
        this.title = 'Edit Local Management';
        // console.log(this.localManagementObject);
      }
    }

    if (this.localManagementObject.websiteRoute) {
      this.showWebsiteLink = true;
    }

  }

  //reportText: any;
  public dischargeTinyMceSettings = {
    skin_url: '../assets/tinymce/skins/ui/oxide',
    skin: 'oxide',
    content_css: '../assets/tinymce/skins/ui/oxide/content.min.css',
    inline: false,
    statusbar: false,
    browser_spellcheck: true,
    forced_root_block: "",
    height: 220,
    extended_valid_elements: 'b/strong,i/em',
    base_url: '/tinymce', // Root for resources
    suffix: '.min',
    formats: {
      bold: { inline: 'b' },
      italic: { inline: 'i' }
    },
    menubar: 'file edit view insert format tools',
    plugins: 'advlist lists table searchreplace insertdatetime autolink visualblocks visualchars fullscreen image link hr pagebreak nonbreaking anchor toc wordcount imagetools textpattern',
    toolbar: 'bold italic underline subscript superscript removeformat | forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | fontsizeselect',
  };


  changeLookupType() {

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
          this.localManagementObject.photo = this.imgSrc;
        };
      };
    }
  }

  onSave() {
    if (!this.localManagementObject.name || !this.localManagementObject.photo) {
      //alert()
      this.toastr.warning('Please Enter Required data');
      return;
    }

    if (!this.localManagementObject.photo || !this.localManagementObject.photo.startsWith('data:image')) {
      delete this.localManagementObject.photo;
    }

    // console.log(this.lookupObject);

    if (this.localManagementObject && this.localManagementObject.id) {
      this.update();
    } else {
      this.create();
    }
  }

  create() {
    this.localManagementService.create(this.localManagementObject).subscribe(
      {

        next: (res) => {

          // console.log('res', res);

          if (res.info.success) {

            this.toastr.success(res.info.message);
            this.onClose.next(true);
            this.clearFiled();
            this.localManagementModalRef.hide();
          } else {
            //  console.log("response was not successful", res);
            //  this.toastr.warning(res.message);
            // this.checkIfDisabled = false;
          }
        }, error: (error) => {
          //  console.log('ERROR', error);
          //  this.toastr.warning('service endpoint is not available', error);
          //   this.checkIfDisabled = false;
        }
      });

  }

  update() {
    this.localManagementService.update(this.localManagementObject, this.selectedLocalManagement.id).subscribe(
      {

        next: (res) => {

          if (res.info.success) {

            this.toastr.success(res.info.message);
            this.onClose.next(true);
            this.clearFiled();
            this.localManagementModalRef.hide();
          } else {
            //  console.log("response was not successful", res);
            //  this.toastr.warning(res.message);
            // this.checkIfDisabled = false;
          }
        }, error: (error) => {
          // console.log('ERROR', error);

        }
      });
  }


  clearFiled() {
    this.localManagementObject.name = null;
    this.localManagementObject.designation = null;
    this.localManagementObject.photo = null;
    this.localManagementObject.description = null;
    this.localManagementObject.order = null;
    this.localManagementObject.isActive = 1;
  }

}
