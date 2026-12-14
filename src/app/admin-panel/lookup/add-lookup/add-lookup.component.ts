import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { LookupService } from '../../_core/service/lookup.service';
// import { SweetToastService } from '../../_core/service/sweet-toast.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-lookup',
  templateUrl: './add-lookup.component.html',
  styleUrls: ['./add-lookup.component.css']
})
export class AddLookupComponent implements OnInit {

  onClose: any = new Subject();
  token: string | undefined;
  selectedLookup: any;

  public lookupObject: any = {
    orderNo: null,
    lookupType: null,
    lookupTitle: null,
    shortDescription: null,
    lookupDescription: null,
    photo: null,
    imageAltText: null,
    activeStatus: 1,
    deadline: null,
    publishedDate: null,
    address: null,
    jobType: null,
    department: null,
    promoFlag: null,
    promoEnd: null
  }

  public logoSrc: any;
  public imgSrc: any;
  isEdit: any = false;
  title: any = 'Add Lookup';

  aboutusList: any = [];
  servicefacilityList: any = [];
  selectedLookupType: any;
  noticeBoardList: any = [];
  contactsList: any = [];
  blogList: any = [];
  sliderList: any = [];
  jobLookupId: any;

  constructor(
    public toastr: ToastrService,
    public lookuptbsModalRef: BsModalRef,
    private lookupService: LookupService
  ) { }

  ngOnInit(): void {

    this.onClose = new Subject();
    this.getLookupType();
    this.getLookupTypeMenu();
    // console.log('selected lookup', this.selectedLookup);


    if (this.token && this.token == 'E') {
      if (this.selectedLookup && this.selectedLookup.id) {
        this.lookupObject = this.selectedLookup;
        this.isEdit = true;
        // console.log('Data TEST', this.lookupObject);
        this.title = 'Edit Lookup';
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

  getLookupType() {
    this.lookupService.getLookupType().subscribe((res: any) => {
      if (res) {
        // console.log("lookup res", res);
        
        this.aboutusList = res.aboutus ? res.aboutus : [];
        this.servicefacilityList = res.servicefacility ? res.servicefacility : [];
        this.noticeBoardList = res.noticeBoard ? res.noticeBoard : [];
        this.blogList = res.blog ? res.blog : [];
        this.contactsList = res.contacts ? res.contacts : [];
        this.sliderList = res.slider ? res.slider : [];

        const allData = this.aboutusList.concat(this.servicefacilityList, this.noticeBoardList, this.blogList, this.contactsList, this.sliderList);

        if (this.selectedLookup) {
          this.selectedLookupType = allData.filter((elm: any) => { return elm.lookupType == this.selectedLookup.lookupType })[0];
        }
      }

    });
  }

  getLookupTypeMenu() {
    this.lookupService.getLookupMenu().subscribe(
      res => {
        // console.log(res);
        // this.aboutusList = res.aboutus ? res.aboutus : [];
        // this.servicefacilityList = res.servicefacility ? res.servicefacility : [];
        // const allData = this.aboutusList.concat(this.servicefacilityList);
        // if (this.selectedLookup) {
        //   this.selectedLookupType = allData.filter((elm: any) => { return elm.lookupType == this.selectedLookup.lookupType })[0];
        // }

      }
    )
  }

  changeLookupType(e: any) {
    // console.log('SELECTED LOOKUP', this.selectedLookupType);
    this.jobLookupId = this.selectedLookupType.lookupType;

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
          this.lookupObject.photo = this.imgSrc;
        };
      };
    }
  }

  onSave() {

    if (!this.lookupObject.orderNo) {
      this.toastr.warning("Please Enter SL no");
      return;
    }

    if (!this.selectedLookupType || !this.selectedLookupType.lookupType) {
      this.toastr.warning("Please Select Lookup Type")
      return;
    }

    if (!this.lookupObject.lookupTitle) {
      this.toastr.warning("Please Enter Title");
      return;
    }

    this.lookupObject.lookupType = this.selectedLookupType.lookupType;
    this.lookupObject.moduleNo = this.selectedLookupType.moduleNo;
    this.lookupObject.photo = this.imgSrc ? this.imgSrc : null;

    // console.log(this.lookupObject);

    if (this.lookupObject && this.lookupObject.id) {
      this.update();
    } else {
      this.create();
    }
  }

  create() {
    this.lookupService.create(this.lookupObject).subscribe(
      {
        next: (res) => {
          // console.log('res', res);
          if (res.info.success) {

            this.toastr.success(res.info.message);
            this.onClose.next(true);
            this.clearFiled();
            this.lookuptbsModalRef.hide();

          } else {

          }
        }, error: (error) => {

        }
      });
  }

  update() {
    this.lookupService.update(this.lookupObject, this.selectedLookup.id).subscribe(
      {
        next: (res) => {
          if (res.info.success) {
            this.toastr.success(res.info.message);
            this.onClose.next(true);
            this.clearFiled();
            this.lookuptbsModalRef.hide();
          } else {

          }
        }, error: (error) => {
          // console.log('ERROR', error);
        }
      });
  }


  clearFiled() {
    this.lookupObject.orderNo = 0;
    this.lookupObject.lookupTitle = null;
    this.lookupObject.shortDescription = null;
    this.lookupObject.lookupDescription = null;
    this.lookupObject.imageAltText = null;
    this.lookupObject.activeStatus = 1;
  }

}
