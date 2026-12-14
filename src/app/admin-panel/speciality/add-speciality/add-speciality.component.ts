import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { SpecialityService } from '../../_core/service/speciality.service';
import { SweetToastService } from '../../_core/service/sweet-toast.service';

@Component({
  selector: 'app-add-speciality',
  templateUrl: './add-speciality.component.html',
  styleUrls: ['./add-speciality.component.css']
})
export class AddSpecialityComponent implements OnInit {

  token: string | undefined;
  selecteSpeciality: any;
  onClose: any = new Subject();

  public specialityObject: any = {
    specialityName: null,
    order: null,
    isActive: 1
  }

  public logoSrc: any;
  public imgSrc: any;
  isEdit: any = false;
  title: any = 'Add Speciality';


  aboutusList: any = [];
  servicefacilityList: any = [];
  selectedLookupType: any;

  constructor(
    private toastr: SweetToastService,
    public specialityModalRef: BsModalRef,
    private specialityService: SpecialityService
  ) { }

  ngOnInit(): void {

    this.onClose = new Subject();
    //this.getLookupType();
    //this.getLookupTypeMenu();

    // console.log(this.selecteSpeciality);

    if (this.token && this.token == 'E') {
      if (this.selecteSpeciality && this.selecteSpeciality.id) {
        this.specialityObject = this.selecteSpeciality;
        this.isEdit = true;
        this.title = 'Edit Speciality';
      }
    }
  }

  public pdfChangeEvent(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        this.specialityObject.tenderPDF = reader.result; // Base64 PDF for preview & upload
      };
    }
  }

  //reportText: any;
  // public dischargeTinyMceSettings = {
  //   skin_url: '../assets/tinymce/skins/ui/oxide',
  //   skin: 'oxide',
  //   content_css: '../assets/tinymce/skins/ui/oxide/content.min.css',
  //   inline: false,
  //   statusbar: false,
  //   browser_spellcheck: true,
  //   forced_root_block: "",
  //   height: 220,
  //   extended_valid_elements: 'b/strong,i/em',
  //   base_url: '/tinymce', // Root for resources
  //   suffix: '.min',
  //   formats: {
  //     bold: { inline: 'b' },
  //     italic: { inline: 'i' }
  //   },
  //   menubar: 'file edit view insert format tools',
  //   plugins: 'advlist lists table searchreplace insertdatetime autolink visualblocks visualchars fullscreen image link hr pagebreak nonbreaking anchor toc wordcount imagetools textpattern',
  //   toolbar: 'bold italic underline subscript superscript removeformat | forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | fontsizeselect',
  // };

  changeLookupType() {
    // console.log(this.selectedLookupType);

  }

  public fileChangeEvent(event: any): void {
    const reader: any = new FileReader();
    if (event) {
      reader.readAsDataURL(event.target.files[0]);
      reader.onloadend = () => {

      };
    }
  }

  onSave() {
    // console.log("Submitting Tender:", this.specialityObject); // Debugging log
  
    if (!this.specialityObject.specialityName) {
      this.toastr.warning('Please Enter Required data');
      return;
    }
  
    if (this.specialityObject && this.specialityObject.id) {
      this.update();
    } else {
      this.create();
    }
  }
  

  create() {
      this.specialityService.create(this.specialityObject).subscribe(
        {
          
          next:(res) => {

            // console.log('res',res);
            
          if (res.info.success) {

            this.toastr.success(res.info.message);
            this.onClose.next(true);
              this.clearFiled();
              this.specialityModalRef.hide();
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
    this.specialityService.update(this.specialityObject, this.selecteSpeciality.id).subscribe(
      {
        
        next:(res) => {

        if (res.info.success)  {

          this.toastr.success(res.info.message);
          this.onClose.next(true);
            this.clearFiled();
            this.specialityModalRef.hide();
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
    this.specialityObject.specialityName = null;
    this.specialityObject.order = null;
    this.specialityObject.isActive = 1;
  }

}
