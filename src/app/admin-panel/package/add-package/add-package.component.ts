import { Component } from '@angular/core';
import { Subject } from 'rxjs';
import { SweetToastService } from '../../_core/service/sweet-toast.service';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { PackagesnService } from '../../_core/service/packagesn.service';

@Component({
  selector: 'app-add-package',
  templateUrl: './add-package.component.html',
  styleUrl: './add-package.component.css'
})
export class AddPackageComponent {

  token: string | undefined;
  selectedPackage: any;

  public packageObject: any = {
    packageName: null,
    packagePrice: null,
    packageItems: null,
    testCount: null,
    isPopular: 0,
    order: null,
    isActive: 1
  }

  public logoSrc: any;
  public imgSrc: any;
  isEdit: any = false;
  title: any = 'Add Package';
  public onClose: Subject<boolean> | undefined;

  constructor(
    private toastr: SweetToastService,
    public packageModalRef: BsModalRef,
    private packageService: PackagesnService
  ) { }

  ngOnInit(): void {

    this.onClose = new Subject();

    if (this.token && this.token == 'E') {
      if (this.selectedPackage && this.selectedPackage.id) {
        this.packageObject = { ...this.selectedPackage };
        this.isEdit = true;
        this.title = 'Edit Package';
      }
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
    let reader: any = new FileReader();
    if (event) {
      reader.readAsDataURL(event.target.files[0]);
      reader.onloadend = () => {
        let image = new Image();
        image.src = reader.result.toString();
        image.onload = () => {
          this.imgSrc = image.src;
          this.packageObject.photo = this.imgSrc;
        };
      };
    }
  }


  onSave() {


    if (!this.packageObject.packageName || !this.packageObject.packagePrice) {
      //alert()
      this.toastr.warning('Please Enter Required data');
      return;
    }

    if (this.packageObject && this.packageObject.id) {
      this.update();
    } else {
      this.create();
    }
  }


  // onSave() {

  //   this.packageObject.isActive = this.packageObject.isActive ? 1 : 0;

  //   if (!this.packageObject.packageName || !this.packageObject.packagePrice) {
  //     this.toastr.warning('Please Enter Required data');
  //     return;
  //   }

  //   if (this.packageObject && this.packageObject.id) {
  //     this.update();
  //   } else {
  //     this.create();
  //   }
  // }

  create() {
    this.packageService.create(this.packageObject).subscribe(
      {

        next: (res) => {

          // console.log('res',res);

          if (res.info.success) {

            this.toastr.success(res.info.message);
            this.onClose?.next(true);
            this.clearFiled();
            this.packageModalRef.hide();
          } else {
             // console.log("response was not successful", res);
            //  this.toastr.warning(res.message);
            // this.checkIfDisabled = false;
          }
        }, error: (error) => {
           // console.log('ERROR', error);
          //  this.toastr.warning('service endpoint is not available', error);
          //   this.checkIfDisabled = false;
        }
      });

  }

  update() {
    this.packageService.update(this.packageObject, this.packageObject.id).subscribe(
      {

        next: (res) => {

          if (res.info.success) {

            this.toastr.success(res.info.message);
            this.onClose?.next(true);
            this.clearFiled();
            this.packageModalRef.hide();
          } else {
             // console.log("response was not successful", res);
            //  this.toastr.warning(res.message);
            // this.checkIfDisabled = false;
          }
        }, error: (error) => {
          // console.log('ERROR', error);

        }
      });
  }


  clearFiled() {
    this.packageObject.packageName = null;
    this.packageObject.packagePrice = null;
    this.packageObject.packageItems = null;
    this.packageObject.order = null;
    this.packageObject.testCount = null;
    this.packageObject.isActive = 1;
    this.packageObject.isPopular = 0;
  }

}
