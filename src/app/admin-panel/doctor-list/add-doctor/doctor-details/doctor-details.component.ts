import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { DoctorService } from '../../../_core/service/doctor.service';

@Component({
  selector: 'app-doctor-details',
  templateUrl: './doctor-details.component.html',
  styleUrls: ['./doctor-details.component.css']
})
export class DoctorDetailsComponent implements OnInit {

  @Input() selectedDoctor: any;
  @Output() basicOutput = new EventEmitter<any>();

  detailsInfo: any = {
    achivement: null,
    successStory: null,
    trainingConference: null,
    researchPublication: null,
    others: null,
  };

  constructor(
    public doctbsModalRef: BsModalRef,
    private doctorService: DoctorService
  ) { }

  ngOnInit(): void {
    // console.log(this.selectedDoctor);
    if (this.selectedDoctor && this.selectedDoctor.id) {
      this.detailsInfo = this.selectedDoctor;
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
    suffix: '.min' ,
    formats: {
      bold: { inline: 'b' },
      italic: { inline: 'i' }
    },
    menubar: 'file edit view insert format tools',
    plugins: 'advlist lists table searchreplace insertdatetime autolink visualblocks visualchars fullscreen image link hr pagebreak nonbreaking anchor toc wordcount imagetools textpattern',
    toolbar: 'bold italic underline subscript superscript removeformat | forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | fontsizeselect',
  };


  onSave() {

    // console.log(this.detailsInfo);

    this.detailsInfo.type = 'details';

    this.doctorService.update(this.detailsInfo, this.selectedDoctor.id).subscribe(
      res => {
        // console.log(res);
        alert(res.info.message);
        this.basicOutput.emit(true);
        this.clearFiled();
        this.doctbsModalRef.hide();

      },
      err => {
        // console.log(err);
        this.basicOutput.emit(true);
      }
    )

  }

  clearFiled() {
    this.detailsInfo.achivement = null;
    this.detailsInfo.successStory = null;
    this.detailsInfo.trainingConference = null;
    this.detailsInfo.researchPublication = null;
    this.detailsInfo.others = null;
  }

}
