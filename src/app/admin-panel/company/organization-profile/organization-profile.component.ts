import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CompanyInfoService } from '../../_core/service/company-info.service';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { Subscription } from 'rxjs';

@Component({
	selector: 'app-organization-profile',
	templateUrl: './organization-profile.component.html',
	styleUrl: './organization-profile.component.css'
})
export class OrganizationProfileComponent implements OnInit {
	organizationModalRef: BsModalRef | undefined;
	private subscriptions: Subscription = new Subscription();

	public companyInfoObject: any = {
      id: null,
      hotline: null,
      email: null,
      phone1: null,
      phone2: null,
      phone3: null,
      phone4: null,
      telPhone1: null,
      telPhone2: null,
      telPhone3: null,
      branchMsg: null,
      photo: null,
      photoDark: null,
      shortDescription: null,
      whatsapp: null,
      address: null,
      facebookUrl: null,
      youtubeUrl: null,
      twitterUrl: null,
      linkedinUrl: null,
      pinterestUrl: null,
      instagramUrl: null,
      webisteUrl: null,
      isActive: true
   };

	public imgSrc: any = null;
	public imgSrcDark: any = null;
	public isEdit: boolean = false;
	public title: string = 'Add Company Info';
	public isLoading: boolean = false;

	constructor(
		private toastr: ToastrService,
		private companyInfoService: CompanyInfoService,
		private modalService: BsModalService,
	) { }

	ngOnInit(): void {
		this.loadCompanyInformation();
	}

	loadCompanyInformation() {
		this.isLoading = true;
		this.companyInfoService.getCompanyInfoList({}).subscribe({
			next: (res: any) => {

				this.isLoading = false;
				if (res && res.data && res.data.rows && res.data.rows.length > 0) {
					const fetchedData = res.data.rows[0];

					
					this.companyInfoObject = { ...fetchedData };
					
					localStorage.removeItem('companyInfo');
					localStorage.setItem('companyInfo', JSON.stringify(this.companyInfoObject));

					this.isEdit = true;
					this.title = 'Edit Company Info';
				} else {
					this.isEdit = false;
					this.title = 'Add Company Info';
				}
			},
			error: (err) => {
				this.isLoading = false;
				this.toastr.error("Failed to load company information.");
				console.error('Error fetching company info:', err);
			}
		});
	}

	public fileChangeEvent(event: any): void {
		const file = event.target.files[0];
		if (file) {
			const reader = new FileReader();
			reader.readAsDataURL(file);
			reader.onloadend = () => {
				const image = new Image();
				image.src = reader.result!.toString();
				image.onload = () => {
					this.imgSrc = image.src;
					this.companyInfoObject.photo = this.imgSrc;
				};
			};
		}
	}

	fileChangeEventForDark(event: any): void {
		const file = event.target.files[0];
		if (file) {
			const reader = new FileReader();
			reader.readAsDataURL(file);
			reader.onloadend = () => {
				const image = new Image();
				image.src = reader.result!.toString();
				image.onload = () => {
					this.imgSrcDark = image.src;
					this.companyInfoObject.photoDark = this.imgSrcDark;
				};
			};
		}
	}


	onSave() {
		if (!this.companyInfoObject.branchMsg) {
			this.toastr.warning("Please Enter Company / Branch Name");
			return;
		}
		if (!this.companyInfoObject.hotline) {
			this.toastr.warning("Please Enter Company Hotline");
			return;
		}

		this.companyInfoObject.photo = this.imgSrc ? this.imgSrc : null;
		this.companyInfoObject.photoDark = this.imgSrcDark ? this.imgSrcDark : null;

		if (this.companyInfoObject && this.companyInfoObject.id) {
			this.updateCompany();
		} else {
			this.createCompany();
		}
	}

	// Create Company
	createCompany() {
		this.companyInfoService.create(this.companyInfoObject).subscribe({
			next: (res: any) => {
				if (res.info.success) {
					this.toastr.success(res.info.message || "Information Saved Successfully!");
					this.loadCompanyInformation();
				} else {
					this.toastr.error(res.info.message || "Something went wrong.");
				}
			},
			error: (err) => {
				this.toastr.error("Error occurred while saving data.");
				console.error(err);
			}
		});
	}

	updateCompany() {
		this.companyInfoService.update(this.companyInfoObject, this.companyInfoObject.id).subscribe({
			next: (res: any) => {
				if (res.info.success) {
					this.toastr.success(res.info.message || "Information Updated Successfully!");
					this.loadCompanyInformation();
				} else {
					this.toastr.error(res.info.message || "Update failed.");
				}
			},
			error: (err) => {
				this.toastr.error("Error occurred while updating data.");
				console.error(err);
			}
		});
	}


	makeFormEmpty() {


		const initialState = {
			title: 'Are you sure?',
			title2: 'You want to remove all the company data?',
		};
		// class: 'modal-lg',
		this.organizationModalRef = this.modalService.show(ConfirmationDialogComponent, {
			initialState
		});

		
		this.subscriptions.add(
			this.organizationModalRef.content.onClose.subscribe((res: any) => {
				if (res) {
					this.companyInfoObject = {
						id: this.isEdit ? this.companyInfoObject.id : null,
						hotline: null,
						email: null,
						phone1: null,
						phone2: null,
						phone3: null,
						phone4: null,
						telPhone1: null,
						telPhone2: null,
						telPhone3: null,
						branchMsg: null,
						photo: this.isEdit ? this.companyInfoObject.photo : null,
						photoDark: this.isEdit ? this.companyInfoObject.photoDark : null,
						whatsapp: null,
						address: null,
						facebookUrl: null,
						youtubeUrl: null,
						twitterUrl: null,
						linkedinUrl: null,
						pinterestUrl: null,
						instagramUrl: null,
						webisteUrl: null,
						isActive: true
					};
					this.imgSrc = null;
					this.toastr.info("Form fields have been cleared.");
				}
			}),
		);



      
   }
}