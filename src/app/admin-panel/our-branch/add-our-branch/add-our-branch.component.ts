import { Component, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { SweetToastService } from '../../_core/service/sweet-toast.service';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { OurBranchService } from '../../_core/service/our-branch.service';

@Component({
  selector: 'app-add-our-branch',
  templateUrl: './add-our-branch.component.html',
  styleUrl: './add-our-branch.component.css'
})
export class AddOurBranchComponent implements OnInit {

  token: string | undefined; // 'E' for Edit
  selectedBranch: any;
  
  public branchObject: any = {
    branchName: null,
    slug: null,
    companyName: 'Lab Science Diagnostics',
    address: null,
    city: null,
    email: null,
    phoneNumbers: null,
    managerName: null,
    designation: null,
    mapLink: null,
    photo: null,
    description: null,
    order: null,
    isActive: 1,
  }

  public imgSrc: any;
  isEdit: boolean = false;
  title: string = 'Add New Branch';

  onClose: any = new Subject();

  constructor(
    private toastr: SweetToastService,
    public branchModalRef: BsModalRef,
    private branchService: OurBranchService,
  ) { }

  ngOnInit(): void {
    this.onClose = new Subject();

    // Check if it is Edit mode
    if (this.token && this.token === 'E') {
      if (this.selectedBranch && this.selectedBranch.id) {
        this.branchObject = { ...this.selectedBranch }; // Use spread to avoid direct reference issues
        this.isEdit = true;
        this.title = 'Edit Branch';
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
    if (event && event.target.files.length > 0) {
      reader.readAsDataURL(event.target.files[0]);
      reader.onloadend = () => {
        const image = new Image();
        image.src = reader.result.toString();
        image.onload = () => {
          this.imgSrc = image.src;
          this.branchObject.photo = this.imgSrc;
        };
      };
    }
  }

  onSave() {
    // Basic Validation
    if (!this.branchObject.branchName || !this.branchObject.photo) {
      this.toastr.warning('Please enter Branch Name and Upload Image');
      return;
    }

    // Clean up photo property if it's an existing URL and not a new Base64 string
    // This prevents re-uploading the same image if it hasn't changed
    if (this.branchObject.photo && !this.branchObject.photo.startsWith('data:image')) {
      delete this.branchObject.photo;
    }

    if (this.isEdit && this.branchObject.id) {
      this.update();
    } else {
      this.create();
    }
  }

  create() {
    this.branchService.create(this.branchObject).subscribe({
      next: (res) => {
        if (res.info.success) {
          this.toastr.success(res.info.message);
          this.onClose.next(true);
          this.clearFields();
          this.branchModalRef.hide();
        } else {
          this.toastr.warning(res.message || 'Operation failed');
        }
      }, 
      error: (error) => {
        console.error(error);
        this.toastr.warning('Service endpoint is not available');
      }
    });
  }

  update() {
    this.branchService.update(this.branchObject, this.branchObject.id).subscribe({
      next: (res) => {
        if (res.info.success) {
          this.toastr.success(res.info.message);
          this.onClose.next(true);
          this.clearFields();
          this.branchModalRef.hide();
        } else {
          this.toastr.warning(res.message || 'Update failed');
        }
      },
      error: (error) => {
        console.error(error);
        this.toastr.warning('Error updating branch');
      }
    });
  }

  clearFields() {
    this.branchObject = {
      branchName: null,
      slug: null,
      companyName: 'Lab Science Diagnostics',
      address: null,
      city: null,
      email: null,
      phoneNumbers: null,
      managerName: null,
      designation: null,
      mapLink: null,
      photo: null,
      description: null,
      order: null,
      isActive: 1,
    };
    this.imgSrc = null;
  }
}