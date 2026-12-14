import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { faqService } from '../../_core/service/faq.service';
import { SweetToastService } from '../../_core/service/sweet-toast.service';
import { BlogsService } from '../../_core/service/blogs.service';

@Component({
  selector: 'app-add-blog',
  templateUrl: './add-blog.component.html',
  styleUrls: ['./add-blog.component.css']
})
export class AddBlogComponent implements OnInit {

  token: string | undefined;
  selectedblog: any;
  videolink: string | undefined | null = null;

  public blogObject: any = {
    slug: null,
    blogTitle: null,
    shortDesc: null,
    description: null,
    order: null,
    photo: null,
    isActive: 1,
    imageAltText: null,
    metaTitle: null,
    metaDescription: null,
    metaKeywords: null,
    mediaType: null,
    category: null,
    video: null,
    isYoutube: 0
  }

  public logoSrc: any;
  public imgSrc: any;
  isEdit: any = false;
  title: any = 'Add Blog';
  public onClose: Subject<boolean> | undefined;
  aboutusList: any = [];
  servicefacilityList: any = [];

  constructor(
    private toastr: SweetToastService,
    public blogModalRef: BsModalRef,
    private blogService: BlogsService
  ) { }

  ngOnInit(): void {

    this.onClose = new Subject();
    //this.getLookupType();
    //this.getLookupTypeMenu();

    // console.log(this.selectedblog);

    if (this.token && this.token == 'E') {
      if (this.selectedblog && this.selectedblog.id) {
        this.blogObject = this.selectedblog;
        this.isEdit = true;
        this.title = 'Edit Blog';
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
          this.blogObject.photo = this.imgSrc;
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


  videoSrc: string | null | undefined = null;
  videoChangeEvent(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();

      reader.onload = () => {
        this.videoSrc = reader?.result?.toString();
        this.videolink = reader?.result?.toString();
        this.blogObject.video = reader?.result?.toString();

        // console.log("this.videolink:: ", this.videolink)
      };

      reader.readAsDataURL(file);  // Reads the file as a Data URL (Base64)
    }
  }



  onSave() {


    if (!this.blogObject.blogTitle || !this.blogObject.shortDesc || !this.blogObject.description) {
      //alert()
      this.toastr.warning('Please Enter Required data');
      return;
    }

    if (this.blogObject && this.blogObject.id) {
      this.update();
    } else {
      this.create();
    }
  }

  create() {
    this.blogService.create(this.blogObject).subscribe(
      {

        next: (res) => {

          // console.log('res',res);

          if (res.info.success) {

            this.toastr.success(res.info.message);
            // this.onClose.next(true);
            this.clearFiled();
            this.blogModalRef.hide();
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
    this.blogService.update(this.blogObject, this.blogObject.id).subscribe(
      {

        next: (res) => {

          if (res.info.success) {

            this.toastr.success(res.info.message);
            // this.onClose.next(true);
            this.clearFiled();
            this.blogModalRef.hide();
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
    this.blogObject.slug = null;
    this.blogObject.blogTitle = null;
    this.blogObject.shortDesc = null;
    this.blogObject.description = null;
    this.blogObject.order = null;
    this.blogObject.photo = null;
    this.blogObject.isActive = 1;
    this.blogObject.imageAltText = null;
    this.blogObject.metaTitle = null;
    this.blogObject.metaDescription = null;
    this.blogObject.metaKeywords = null;
    this.blogObject.mediaType = null;
    this.blogObject.category = null;
    this.blogObject.video = null;
    this.blogObject.isYoutube = 0;
  }

}
