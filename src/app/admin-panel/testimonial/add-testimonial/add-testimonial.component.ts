import { Component } from '@angular/core';
import { Subject } from 'rxjs';
import { SweetToastService } from '../../_core/service/sweet-toast.service';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { TestimonialService } from '../../_core/service/testimonial.service';

@Component({
  selector: 'app-add-testimonial',
  templateUrl: './add-testimonial.component.html',
  styleUrl: './add-testimonial.component.css'
})
export class AddTestimonialComponent  {

  token: string | undefined;
  selectedTestimonial: any;

  public testimonialObject: any = {
    testimonialName: null,
    phone: null,
    desctiption: null,
    reviewCount: null
  }

  isEdit: any = false;
  title: any = 'Add Testimonial';
  public onClose: Subject<boolean> | undefined;
  aboutusList: any = [];
  servicefacilityList: any = [];

  constructor(
    private toastr: SweetToastService,
    public testimonialModalRef: BsModalRef,
    private testimonialService: TestimonialService
  ) { }

  ngOnInit(): void {

    this.onClose = new Subject();

    if (this.token && this.token == 'E') {
      if (this.selectedTestimonial && this.selectedTestimonial.id) {
        this.testimonialObject = { ...this.selectedTestimonial };
        this.isEdit = true;
        this.title = 'Edit Testimonial';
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

  onSave() {


    if (!this.testimonialObject.testimonialName || !this.testimonialObject.desctiption) {
     //alert()
      this.toastr.warning('Please Enter Required data');
      return;
    }

    if (this.testimonialObject && this.testimonialObject.id) {
      this.update();
    } else {
      this.create();
    }
  }

  create() {
      this.testimonialService.create(this.testimonialObject).subscribe(
        {
          
          next:(res) => {

            // console.log('res',res);
            
          if (res.info.success) {

            this.toastr.success(res.info.message);
            this.onClose?.next(true);
              this.clearFiled();
              this.testimonialModalRef.hide();
          } else {
          //  console.log("response was not successful", res);
          //  this.toastr.warning(res.message);
           // this.checkIfDisabled = false;
          }
        }, error:(error) => {
        //  console.log('ERROR', error);
        //  this.toastr.warning('service endpoint is not available', error);
       //   this.checkIfDisabled = false;
        }
      });

  }

  update() {
    this.testimonialService.update(this.testimonialObject, this.testimonialObject.id).subscribe(
      {
        
        next:(res) => {

        if (res.info.success)  {

          this.toastr.success(res.info.message);
          this.onClose?.next(true);
            this.clearFiled();
            this.testimonialModalRef.hide();
        } else {
        //  console.log("response was not successful", res);
        //  this.toastr.warning(res.message);
         // this.checkIfDisabled = false;
        }
      }, error:(error) => {
         // console.log('ERROR', error);

      }
    });
  }


  clearFiled() {
    this.testimonialObject.testimonialName = null;
    this.testimonialObject.phone = null;
    this.testimonialObject.desctiption = null;
    this.testimonialObject.reviewCount = null;
  }

}
