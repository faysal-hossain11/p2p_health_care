import { Component, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { EditorComponent } from '@tinymce/tinymce-angular';
import { CareerService } from '../../_core/service/career.service';
import { SweetToastService } from '../../_core/service/sweet-toast.service';
import { BannerService } from '../../_core/service/banner.service';



@Component({
  selector: 'app-add-career',
  templateUrl: './add-career.component.html',
  styleUrls: ['./add-career.component.css']
})
export class AddCareerComponent {

  token: string | undefined;
  selectedCareer: any;

  public careerObject: any = {
    careerId: null,
    careerTitle: null,
    slug: null,
    shortDesc: null,
    description: null,
    deadline: null,
    address: null,
    order: null,
    jobType: null,
    department: null,
    isActive: 1,
  }

  public logoSrc: any;
  public imgSrc: any;
  isEdit: any = false;
  title: any = 'Add Career';

  // public onClose: Subject<boolean> | undefined;

  onClose: any = new Subject();

  constructor(
    private toastr: SweetToastService,
    public careerModalRef: BsModalRef,
    private careerService: CareerService,

  ) { }

  ngOnInit(): void {
    this.onClose = new Subject();

    if (this.token && this.token == 'E') {
      if (this.selectedCareer && this.selectedCareer.id) {
        this.careerObject = this.selectedCareer;
        this.isEdit = true;
        this.title = 'Edit Career';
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
    forced_root_block: '',
    height: 220,
    extended_valid_elements: 'b/strong,i/em',
    base_url: '/tinymce', // Root for resources
    suffix: '.min',
    formats: {
      bold: { inline: 'b' },
      italic: { inline: 'i' },
    },
    menubar: 'file edit view insert format tools',
    plugins:
      'advlist lists table searchreplace insertdatetime autolink visualblocks visualchars fullscreen image link hr pagebreak nonbreaking anchor toc wordcount imagetools textpattern',
    toolbar:
      'bold italic underline subscript superscript removeformat | forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | fontsizeselect',
  };


  public fileChangeEvent(event: any): void {
    const reader: any = new FileReader();
    if (event) {
      reader.readAsDataURL(event.target.files[0]);
      reader.onloadend = () => {
        const image = new Image();
        image.src = reader.result.toString();
        image.onload = () => {
          this.imgSrc = image.src;
          this.careerObject.photo = this.imgSrc;
        };
      };
    }
  }

  slugify(text: string): string {
    return text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/[\s\W-]+/g, '-')   // space ও special char → "-"
      .replace(/^-+|-+$/g, '');    // শুরু/শেষের "-" remove
  }


  onSave() {

    if (!this.careerObject.careerTitle || !this.careerObject.shortDesc || !this.careerObject.description || !this.careerObject.deadline || !this.careerObject.address || !this.careerObject.jobType || !this.careerObject.department) {
      //alert()
      this.toastr.warning('Please Enter Required data');
      return;
    }

    if (!this.careerObject.careerTitle || !this.careerObject.photo || !this.careerObject.photo.startsWith('data:image')) {
      delete this.careerObject.photo;
    }

    if (this.careerObject && this.careerObject.id) {
      this.update();
    } else {
      this.create();
    }
  }

  create() {
    this.careerService.create(this.careerObject).subscribe(
      {

        next: (res) => {

          if (res.info.success) {

            this.toastr.success(res.info.message);
            this.onClose.next(true);
            this.clearFiled();
            this.careerModalRef.hide();
          } else {

            this.toastr.warning(res.message);
          }
        }, error: (error) => {
          // console.log(error);
          this.toastr.warning('service endpoint is not available');
        }
      });

  }



  update() {

    this.careerService.update(this.careerObject, this.selectedCareer.id).subscribe(
      {

        next: (res) => {
          if (res.info.success) {
            this.toastr.success(res.info.message);
            this.onClose.next(true);
            this.clearFiled();
            this.careerModalRef.hide();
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
    this.careerObject.careerId = null;
    this.careerObject.careerTitle = null;
    this.careerObject.slug = null;
    this.careerObject.shortDesc = null;
    this.careerObject.description = null;
    this.careerObject.deadline = null;
    this.careerObject.address = null;
    this.careerObject.order = null;
    this.careerObject.jobType = null;
    this.careerObject.department = null;
    this.careerObject.isActive = 1;
  }

}
