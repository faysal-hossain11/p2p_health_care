import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { faqService } from '../../_core/service/faq.service';
import { SweetToastService } from '../../_core/service/sweet-toast.service';

@Component({
	selector: 'app-add-faq',
	templateUrl: './add-faq.component.html',
	styleUrls: ['./add-faq.component.css'],
})
export class AddFaqComponent implements OnInit {
	onClose: any = new Subject();

	token: string | undefined;
	selectedFaq: any;

	public faqObject: any = {
		question: null,
		answerDescription: null,
		activeStatus: 1,
	};

	public logoSrc: any;
	public imgSrc: any;
	isEdit: any = false;
	title: any = 'Add FAQ';

	// public onClose: Subject<boolean> | undefined;

	aboutusList: any = [];
	servicefacilityList: any = [];
	selectedLookupType: any;

	constructor(
		private toastr: SweetToastService,
		public faqModalRef: BsModalRef,
		private faqService: faqService
	) { }

	ngOnInit(): void {
		this.onClose = new Subject();
		//this.getLookupType();
		//this.getLookupTypeMenu();

		// console.log(this.selectedFaq);

		if (this.token && this.token == 'E') {
			if (this.selectedFaq && this.selectedFaq.id) {
				this.faqObject = this.selectedFaq;
				this.isEdit = true;
				this.title = 'Edit Faq';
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

	// getLookupType() {
	//   this.lookupService.getLookupType().subscribe(
	//     res => {
	//       console.log(res);
	//       this.aboutusList = res.aboutus ? res.aboutus : [];
	//       this.servicefacilityList = res.servicefacility ? res.servicefacility : [];
	//       const allData = this.aboutusList.concat(this.servicefacilityList);
	//       if (this.selectedFaq) {
	//         this.selectedLookupType = allData.filter((elm: any) => { return elm.lookupType == this.selectedLookup.lookupType })[0];
	//       }

	//     }
	//   )
	// }

	// getLookupTypeMenu() {
	//   this.lookupService.getLookupMenu().subscribe(
	//     res => {
	//       console.log(res);
	//       // this.aboutusList = res.aboutus ? res.aboutus : [];
	//       // this.servicefacilityList = res.servicefacility ? res.servicefacility : [];
	//       // const allData = this.aboutusList.concat(this.servicefacilityList);
	//       // if (this.selectedLookup) {
	//       //   this.selectedLookupType = allData.filter((elm: any) => { return elm.lookupType == this.selectedLookup.lookupType })[0];
	//       // }

	//     }
	//   )
	// }

	changeLookupType() {
		// console.log(this.selectedLookupType);
	}

	// public fileChangeEvent(event: any): void {
	//   let reader: any = new FileReader();
	//   if (event) {
	//     reader.readAsDataURL(event.target.files[0]);
	//     reader.onloadend = () => {
	//       let image = new Image();
	//       image.src = reader.result.toString();
	//       image.onload = () => {
	//         this.imgSrc = image.src;
	//         this.lookupObject.photo = this.imgSrc;
	//       };
	//     };
	//   }
	// }

	onSave() {
		// if (!this.selectedLookupType || !this.selectedLookupType.lookupType) {
		//   alert("Please Select Lookup Type")
		//   return;
		// }

		if (!this.faqObject.question || !this.faqObject.answerDescription) {
			//alert()
			this.toastr.warning('Please Enter Required data');
			return;
		}

		//this.faqObject.lookupType = this.selectedLookupType.lookupType;
		//  this.faqObject.moduleNo = this.selectedLookupType.moduleNo;
		// this.lookupObject.photo = this.imgSrc ? this.imgSrc : null;

		// console.log(this.lookupObject);

		if (this.faqObject && this.faqObject.id) {
			this.update();
		} else {
			this.create();
		}
	}

	create() {
		this.faqService.create(this.faqObject).subscribe({
			next: (res) => {
				if (res.info.success) {
					this.toastr.success(res.info.message);
					this.onClose.next(true);
					this.clearFiled();
					this.faqModalRef.hide();
				} else {
					// console.log('response was not successful', res);
					this.toastr.warning(res.message);
					// this.checkIfDisabled = false;
				}
			},
			error: (error) => {
				//  console.log('ERROR', error);
				this.toastr.warning('service endpoint is not available', error);
				//   this.checkIfDisabled = false;
			},
		});
	}

	update() {
		this.faqService.update(this.faqObject, this.selectedFaq.id).subscribe({
			next: (res) => {
				if (res.info.success) {
					this.toastr.success(res.info.message);
					this.onClose.next(true);
					this.clearFiled();
					this.faqModalRef.hide();
				} else {
					//  console.log("response was not successful", res);
					this.toastr.warning(res.message);
					// this.checkIfDisabled = false;
				}
			},
			error: (error) => {
				// console.log('ERROR', error);
			},
		});
	}

	clearFiled() {
		this.faqObject.question = null;
		this.faqObject.answerDescription = null;
		this.faqObject.activeStatus = 1;
	}
}
