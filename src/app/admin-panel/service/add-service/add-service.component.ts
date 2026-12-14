import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { ServicesService } from '../../_core/service/services.service';
import { SweetToastService } from '../../_core/service/sweet-toast.service';

@Component({
	selector: 'app-add-service',
	templateUrl: './add-service.component.html',
	styleUrls: ['./add-service.component.css']
})
export class AddServiceComponent implements OnInit {
	public displayType: string = 'icon';

	token: string | undefined;
	selectedService: any;
	showWebsiteLink: boolean = false;

	public serviceObject: any = {
		serviceName: null,
		photo: null,
		mediaType: null,
		icon: '',
		shortDesc: null,
		order: null,
		isActive: 1,
	}

	public logoSrc: any;
	public imgSrc: any;
	isEdit: any = false;
	title: any = 'Add Service';

	// public onClose: Subject<boolean> | undefined;

	onClose: any = new Subject();

	aboutusList: any = [];
	servicefacilityList: any = [];
	selectedLookupType: any;

	constructor(
		private toastr: SweetToastService,
		public serviceModalRef: BsModalRef,
		private servicesService: ServicesService,

	) { }

	ngOnInit(): void {

		this.onClose = new Subject();
		//this.getLookupType();
		//this.getLookupTypeMenu();

		// console.log(this.selectedService);


		if (this.token && this.token == 'E') {
			if (this.selectedService && this.selectedService.id) {
				this.serviceObject = this.selectedService;
				this.isEdit = true;
				this.title = 'Edit Service';
				this.displayType = this.selectedService.mediaType ? this.selectedService.mediaType : 'icon';
				// console.log(this.serviceObject);
			}
		}

		if (this.serviceObject.websiteRoute) {
			this.showWebsiteLink = true;
		}

	}

	//reportText: any;
	public dischargeTinyMceSettings = {
		skin_url: '/tinymce/skins/ui/oxide',
		skin: 'oxide',
		content_css: '/tinymce/skins/ui/oxide/content.min.css',
		branding: false,
		inline: false,
		statusbar: false,
		browser_spellcheck: true,
		forced_root_block: "",
		height: 250,
		extended_valid_elements: 'b/strong,i/em',
		base_url: '/tinymce', // Root for resources
		suffix: '.min',
		formats: {
			bold: { inline: 'b' },
			italic: { inline: 'i' }
		},
		setup: function (editor: any) {
			editor.on('init', function () {
				editor.getContainer().style.border = "1px solid #d1d5db";
				editor.getContainer().style.borderRadius = "8px";
				editor.getContainer().style.overflow = "hidden";
			});
		},
		menubar: 'file edit view insert format tools',
		plugins: 'advlist lists table searchreplace insertdatetime autolink visualblocks visualchars fullscreen image link hr pagebreak nonbreaking anchor toc wordcount imagetools textpattern media preview help charmap code',

		toolbar: 'undo redo | styles | bold italic underline subscript superscript | forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | fontsizeselect | removeformat | link image',
	};



	slugify(text: string): string {
		return text
			.toString()
			.toLowerCase()
			.trim()
			.replace(/[\s\W-]+/g, '-')   // space ও special char → "-"
			.replace(/^-+|-+$/g, '');    // শুরু/শেষের "-" remove
	}

	public fileChangeEvent(event: any): void {
		const reader: any = new FileReader();
		if (event) {
			reader.readAsDataURL(event.target.files[0]);
			reader.onloadend = () => {
				const image = new Image();
				image.src = reader.result.toString();
				image.onload = () => {
					this.imgSrc = image.src;
					this.serviceObject.photo = this.imgSrc;
				};
			};
		}
	}

	onSave() {
		// const hasImage = this.displayType === 'image' && this.serviceObject.photo;
		// const hasIcon = this.displayType === 'icon' && this.serviceObject.icon;

		// if (!this.serviceObject.serviceName || (!hasImage && !hasIcon)) {
		// 	this.toastr.warning('Please Enter Service Name and Image/Icon');
		// 	return;
		// }

		// সেভ করার সময় অপ্রয়োজনীয় ডাটা রিমুভ করার লজিক
		// if (this.displayType === 'icon') {
		// 	delete this.serviceObject.photo;
		// }

		this.serviceObject.mediaType = this.displayType;


		if (!this.serviceObject.serviceName || !this.serviceObject.photo) {
			this.toastr.warning('Please Enter Required data');
			return;
		}
		if (!this.serviceObject.photo || !this.serviceObject.photo.startsWith('data:image')) {
			delete this.serviceObject.photo;
		}


		if (this.serviceObject && this.serviceObject.id) {
			this.update();
		} else {
			this.create();
		}
	}

	create() {
		this.servicesService.create(this.serviceObject).subscribe(
			{

				next: (res) => {

					// console.log('res', res);

					if (res.info.success) {

						this.toastr.success(res.info.message);
						this.onClose.next(true);
						this.clearFiled();
						this.serviceModalRef.hide();
					} else {
						// console.log("response was not successful", res);
						//  this.toastr.warning(res.message);
						// this.checkIfDisabled = false;
					}
				}, error: (error) => {
					// console.log('ERROR', error);
					//  this.toastr.warning('service endpoint is not available', error);
					//   this.checkIfDisabled = false;
				}
			});

	}

	update() {
		this.servicesService.update(this.serviceObject, this.selectedService.id).subscribe(
			{

				next: (res) => {

					if (res.info.success) {

						this.toastr.success(res.info.message);
						this.onClose.next(true);
						this.clearFiled();
						this.serviceModalRef.hide();
					} else {
						// console.log("response was not successful", res);
						//  this.toastr.warning(res.message);
						// this.checkIfDisabled = false;
					}
				}, error: (error) => {
					// console.log('ERROR', error);

				}
			});
	}


	extractIconClass(event: any) {
		const inputValue = event.target.value;
		
		const classRegex = /class=["'](.*?)["']/;
		const match = inputValue.match(classRegex);

		if (match && match[1]) {
			this.serviceObject.icon = match[1];
		} else {
			this.serviceObject.icon = inputValue;
		}
	}


	clearFiled() {
		this.serviceObject.serviceName = null;
		this.serviceObject.photo = null;
		this.serviceObject.shortDesc = null;
		this.serviceObject.order = null;
		this.serviceObject.isActive = 1;
	}
}
