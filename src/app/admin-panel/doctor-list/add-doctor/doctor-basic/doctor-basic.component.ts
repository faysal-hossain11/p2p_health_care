import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { SweetToastService } from '../../../_core/service/sweet-toast.service';
import { DoctorService } from '../../../_core/service/doctor.service';
import { DepartmentService } from '../../../_core/service/department.service';
import { SpecialityService } from '../../../_core/service/speciality.service';

@Component({
  selector: 'app-doctor-basic',
  templateUrl: './doctor-basic.component.html',
  styleUrls: ['./doctor-basic.component.css']
})
export class DoctorBasicComponent implements OnInit {
  departmentlist: any = [];
  selectedDepartment: any;
  specialityList: any;

  @Input() selectedDoctor: any;

  @Output() basicOutput = new EventEmitter<any>();

  public basicInfo: any = {
    doctorName: null,
    speciality: null,
    onlineDoctor: null,
    onlineSlot: null,
    gender: null,
    dob: null,
    email: null,
    mobileNo: null,
    designation: null,
    department: null,
    degree1: null,
    photo: null,
    address1: null,
    promoFlag: null,
    promoText: null,
    newDoctor: null,
    promoEnd: null,
    photoId: null
  }

  public imgSrc: any;


  constructor(
    private toastr: SweetToastService,
    public doctbsModalRef: BsModalRef,
    private doctorService: DoctorService,
    private departmentService: DepartmentService,
    private specialityService: SpecialityService
  ) { }

  ngOnInit(): void {
    this.getDepartmentList();
    this.getSpecialityList();
    // console.log(this.selectedDoctor);

    if (this.selectedDoctor && this.selectedDoctor.id) {
      this.basicInfo = this.selectedDoctor;
      this.basicInfo.promoEnd = this.basicInfo.promoEnd ? new Date(this.basicInfo.promoEnd) : null;

      // this.getBase64ImageFromUrl(this.basicInfo.photo)
      //   .then(result => {
      //     this.imgSrc = result;
      //   })
      //   .catch(
      //     err => { console.error(err) }
      //   );
    }

  }

  getSpecialityList() {
    this.specialityService.getSpecialityList({}).subscribe((res) => {
      this.specialityList = res.data.rows ? res.data.rows : [];
      // console.log("getSpecialityList from admin doctor list", this.specialityList);
    })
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
          this.basicInfo.photo = this.imgSrc;
        };
      };
    }
  }

  async getBase64ImageFromUrl(imageUrl: any) {
    const res = await fetch(imageUrl);
    const blob = await res.blob();
    return new Promise((resolve, reject) => {
      let reader = new FileReader();
      reader.addEventListener("load", function () {
        resolve(reader.result);
      }, false);
      reader.onerror = () => {
        return reject(this);
      };
      reader.readAsDataURL(blob);
    })
  }

  getDepartmentList() {
    this.departmentService.getDepartmentGrid({}).subscribe(
      res => {
        this.departmentlist = res.data.rows ? res.data.rows : [];
        // console.log(this.departmentlist); 
      }
    )
  }

  onSave() {

    if (!this.basicInfo.doctorName) {
      this.toastr.warning("Please Enter Doctor Name");
      return;
    }
    if (!this.basicInfo.department) {
      this.toastr.warning("Please Enter Department");
      return;
    }
    // if (!this.basicInfo.mobileNo) {
    //   this.toastr.warning("Please Enter Mobile Number");
    //   return;
    // }
    if (!this.basicInfo.gender) {
      this.toastr.warning("Please Enter Gender");
      return;
    }

    this.basicInfo.photo = this.imgSrc ? this.imgSrc : null;
    this.basicInfo.type = 'basic';

    // console.log(this.basicInfo);

    if (this.selectedDoctor && this.selectedDoctor.id) {
      this.update();
    } else {
      this.create();
    }
  }

  create() {
    this.doctorService.create(this.basicInfo).subscribe(
      {
        next: (res) => {
          // console.log(res);
          if (res.info.success) {
            this.toastr.success(res.info.message);
            this.basicOutput.emit(true);
            this.clearFiled();
            this.doctbsModalRef.hide();

          } else {

          }
        }, error: (error) => {

        }

      });
  }

  update() {
    this.doctorService.update(this.basicInfo, this.selectedDoctor.id).subscribe(
      {
        next: (res) => {
          if (res.info.success) {
            this.toastr.success(res.info.message);
            this.basicOutput.emit(true);
            this.clearFiled();
            this.doctbsModalRef.hide();

          } else {

          }


        }, error: (error) => {

        }



      });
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
  //   base_url: '/tinymce', 
  //   suffix: '.min' ,
  //   formats: {
  //     bold: { inline: 'b' },
  //     italic: { inline: 'i' }
  //   },
  //   menubar: 'file edit view insert format tools',
  //   plugins: 'advlist lists table searchreplace insertdatetime autolink visualblocks visualchars fullscreen image link hr pagebreak nonbreaking anchor toc wordcount imagetools textpattern',
  //   toolbar: 'bold italic underline subscript superscript removeformat | forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | fontsizeselect',
  // };


  clearFiled() {
    this.basicInfo.doctorName = null;
    this.basicInfo.speciality = null;
    this.basicInfo.onlineDoctor = null;
    this.basicInfo.onlineSlot = null;
    this.basicInfo.gender = null;
    this.basicInfo.dob = null;
    this.basicInfo.email = null;
    this.basicInfo.mobileNo = null;
    this.basicInfo.designation = null;
    this.basicInfo.department = null;
    this.basicInfo.degree1 = null;
    this.basicInfo.photo = null;
    this.basicInfo.address1 = null;
    this.basicInfo.promoFlag = null;
    this.basicInfo.promoText = null;
    this.basicInfo.newDoctor = null;
    this.basicInfo.promoEnd = null;
  }
}

