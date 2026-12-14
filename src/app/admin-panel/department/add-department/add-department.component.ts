import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { SweetToastService } from '../../_core/service/sweet-toast.service';
import { Subject } from 'rxjs';
import { DepartmentService } from '../../_core/service/department.service';

@Component({
  selector: 'app-add-department',
  templateUrl: './add-department.component.html',
  styleUrls: ['./add-department.component.css']
})
export class AddDepartmentComponent implements OnInit {

  @Input() selectedDepartment: any;
  @Output() basicOutput = new EventEmitter<any>();

  onClose: any = new Subject();

  token: string | undefined;

  public departmentObject: any = {
    deptId: null,
    deptName: null,
    shortDescription: null,
    description: null,
    slug: '',
    contactInfo: null,
    logo: null,
    photo: null,
    activeStatus: null
  }

  public logoSrc: any;
  public imgSrc: any;
  isEdit: any = false;
  title: any = 'Add Department';

  // public onClose: Subject<boolean> | undefined;

  constructor(
    private toastr: SweetToastService,
    public departmentbsModalRef: BsModalRef,
    private departmentService: DepartmentService
  ) { }

  ngOnInit(): void {

    this.onClose = new Subject();

    if (this.token && this.token == 'E') {
      if (this.selectedDepartment && this.selectedDepartment.id) {
        this.departmentObject = this.selectedDepartment;
        this.isEdit = true;
        this.title = 'Edit Department';
      }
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

  public logoFileChangeEvent(event: any): void {
    let reader: any = new FileReader();
    if (event) {
      reader.readAsDataURL(event.target.files[0]);
      reader.onloadend = () => {
        let image = new Image();
        image.src = reader.result.toString();
        image.onload = () => {
          this.logoSrc = image.src;
          this.departmentObject.logo = this.logoSrc;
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
          this.departmentObject.photo = this.imgSrc;
        };
      };
    }
  }

  onSave() {

    // if (!this.departmentObject.deptId) {
    //   this.toastr.warning("Please Enter Department ID");
    //   return;
    // }

    if (!this.departmentObject.deptName) {
      this.toastr.warning("Please Enter Department Name");
      return;
    }

    this.departmentObject.logo = this.logoSrc ? this.logoSrc : null;
    this.departmentObject.photo = this.imgSrc ? this.imgSrc : null;

    // console.log(this.departmentObject);

    if (this.departmentObject && this.departmentObject.id) {
      this.update();
    } else {
      this.create();
    }
  }

  create() {
    this.departmentService.create(this.departmentObject).subscribe(
      {
        next: (res) => {
          // console.log('res',res);
          if(res.info.success) {

            this.toastr.success(res.info.message);
            this.onClose.next(true);
            this.clearFiled();
            this.departmentbsModalRef.hide();

          } else {

          }
        }, error: (error) => {

        }
       
      
    
      });
  }

  update() {
    this.departmentService.update(this.departmentObject, this.selectedDepartment.id).subscribe(
      {
        next:(res) => {
          if(res.info.success) {
            this.toastr.success(res.info.message);
            this.onClose.next(true);
            this.clearFiled();
            this.departmentbsModalRef.hide();
          } else {

          }

        }, error: (error) => {
          // console.log('ERROR',error);
        }     
  });
}


  clearFiled() {
    this.departmentObject.deptId = null;
    this.departmentObject.deptName = null;
    this.departmentObject.shortDescription = null;
    this.departmentObject.description = null;
    this.departmentObject.contactInfo = null;
    this.departmentObject.logo = null;
    this.departmentObject.photo = null;
    this.departmentObject.slug = '';
    this.departmentObject.activeStatus = null;
  }


    public dischargeTinyMceSettings = {
      skin_url: '/tinymce/skins/ui/oxide',
      skin: 'oxide',
      content_css: '/tinymce/skins/ui/oxide/content.min.css',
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

}
