import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { LookupService } from '../../_core/service/lookup.service';
import dischargeTinyMceSettings from '../tinymceSettings';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';

@Component({
	selector: 'app-overview',
	templateUrl: './overview.component.html',
	styleUrl: './overview.component.css'
})
export class OverviewComponent implements OnInit {
	@ViewChild('overviewFileInput')
	private overviewFileInput?: ElementRef<HTMLInputElement>;

	public dischargeTinyMceSettings = dischargeTinyMceSettings;

	// selectedLookup: any;
	selectedLookupType: any;

	public logoSrc: any;
	public imgSrc: any;


	public isEdit = false;
	public isDragging = false;
	

	public lookupObject: any = {
		orderNo: null,
		lookupType: null,
		lookupTitle: null,
		shortDescription: null,
		lookupDescription: null,
		photo: null,
		activeStatus: 1,
	}
	
	bsModalRef?: BsModalRef;


	constructor(
		private toastr: ToastrService,
		private lookupService: LookupService,
		private modalService: BsModalService
	) { }

	ngOnInit(): void {
		this.getLookupType();
	}

	getLookupType(){
		this.lookupService.getLookupType().subscribe({
			next: (res: any) => {
				this.selectedLookupType = res?.aboutus ? res?.aboutus[0] : {};
				this.findLookupByType();
			}
		})
	}
	

	private findLookupByType(): void {
		const reqObj = { lookupType: this.selectedLookupType.lookupType };
		this.lookupService.getByType(reqObj).subscribe({
			next: (res: any) => {
				const data = res?.data?.[0];

				
				if (data) {
					const { id, orderNo, lookupType, lookupTitle, moduleNo, shortDescription, lookupDescription, photo, photoId, activeStatus } = res?.data?.[0];
					this.lookupObject = { id, orderNo, lookupType, lookupTitle, moduleNo, shortDescription, lookupDescription, photo, photoId, activeStatus }
				} else {
					this.lookupObject = { ...this.lookupObject };
					this.lookupObject.moduleNo = this.selectedLookupType.moduleNo;
					this.lookupObject.lookupType = this.selectedLookupType.lookupType;
				}

				// ensure defaults for UI binding
				if (this.lookupObject && this.lookupObject.orderNo == null) this.lookupObject.orderNo = null;
				if (this.lookupObject?.activeStatus == null) this.lookupObject.activeStatus = 1;
			},
			error: () => {
				// keep form usable
				this.lookupObject = this.lookupObject ?? {};
				this.lookupObject.lookupType = this.selectedLookupType.lookupType;
				this.lookupObject.moduleNo = this.selectedLookupType.moduleNo;
			}
		});
	}



	

	private handleFile(file: File | null | undefined): void {
		if (!file) return;

		const reader = new FileReader();
		reader.readAsDataURL(file);
		reader.onloadend = () => {
			const image = new Image();
			image.src = (reader.result as string) || '';
			image.onload = () => {
				this.imgSrc = image.src;
				this.lookupObject.photo = this.imgSrc;

				if (this.overviewFileInput?.nativeElement) {
					this.overviewFileInput.nativeElement.value = '';
				}
			};
		};
	}



	public fileChangeEvent(event: any): void {
		// console.log("hitting")
		const file = event?.target?.files?.[0];
		this.handleFile(file);
	}

	public resetOverviewImage(): void {
		this.lookupObject.photo = null;
		this.lookupObject.id = this.lookupObject.id ?? this.lookupObject?.id;
		this.imgSrc = null;

		if (this.overviewFileInput?.nativeElement) {
			this.overviewFileInput.nativeElement.value = '';
		}
	}



	public onDragOver(event: DragEvent): void {
		event.preventDefault();
		this.isDragging = true;
	}

	public onDragLeave(event: DragEvent): void {
		event.preventDefault();
		this.isDragging = false;
	}

	public onDrop(event: DragEvent): void {
		event.preventDefault();
		this.isDragging = false;

		const file = event.dataTransfer?.files?.[0];
		this.handleFile(file);
	}



	onSave(): void {
		if (!this.lookupObject) return;

		// if (!this.lookupObject.orderNo) {
		// 	this.toastr.warning('Please Enter Order No');
		// 	return;
		// }

		if (!this.lookupObject.lookupTitle) {
			this.toastr.warning('Please Enter Title');
			return;
		}

		if (!this.lookupObject.shortDescription) {
			this.toastr.warning('Please Enter Short Description');
			return;
		}

		this.lookupObject.lookupType = this.selectedLookupType.lookupType;
		this.lookupObject.moduleNo = this.selectedLookupType.moduleNo;
		this.lookupObject.photo = this.imgSrc ? this.imgSrc : null;

		if (this.lookupObject?.id) {

			this.update();
		} else {
			this.create();
		}

	}
	

	private create(): void {
		this.lookupService.create(this.lookupObject).subscribe({
			next: (res) => {
				if (res?.info?.success) {
					this.toastr.success(res.info.message);
					this.onAfterSaveSuccess();
				} else {
					this.toastr.warning(res?.info?.message || 'Unable to create overview');
				}
			},
			error: () => {
				this.toastr.error('Something went wrong while creating overview');
			}
		});
	}



	private update(): void {
		// console.log("update lookup", this.lookupObject);

		const id = this.lookupObject?.id;

		if (!id) {
			this.toastr.warning('No overview record available to update');
			return;
		}

		this.lookupService.update(this.lookupObject, id).subscribe({
			next: (res) => {
				if (res?.info?.success) {
					this.toastr.success(res.info.message);
					this.onAfterSaveSuccess();
				} else {
					this.toastr.warning(res?.info?.message || 'Unable to update overview');
				}
			},
			error: () => {
				this.toastr.error('Something went wrong while updating overview');
			}
		});
	}





	delete(): void {
		const id = this.lookupObject?.id;
		if (!id) {
			this.toastr.warning('No overview record selected to delete');
			return;
		}

		this.lookupService.delete(id).subscribe({
			next: (res) => {
				if (res?.info?.success) {
					this.toastr.success(res.info.message);
					this.clearFields();
				} else {
					this.toastr.warning(res?.info?.message || 'Unable to delete overview');
				}
			},
			error: () => {
				this.toastr.error('Something went wrong while deleting overview');
			}
		});
	}


	private onAfterSaveSuccess(): void {
		this.findLookupByType();
	}



	clearFields(): void {
		this.lookupObject.orderNo = 0;
		this.lookupObject.lookupTitle = null;
		this.lookupObject.shortDescription = null;
		this.lookupObject.lookupDescription = null;
		this.lookupObject.photo = null;
		this.imgSrc = null;
		this.lookupObject.activeStatus = 1;
		this.lookupObject.id = null;
		// this.selectedLookup = null;
	}


	// get hasFormData(): boolean {
	// 	return !!(
	// 		this.lookupObject?.lookupTitle?.trim() ||
	// 		this.lookupObject?.orderNo ||
	// 		this.lookupObject?.shortDescription ||
	// 		this.lookupObject?.lookupDescription ||
	// 		this.lookupObject?.photo
	// 	);
	// }




	makeFormEmpty(){
		const initialState = {
			title: 'Are you sure?',
			title2: 'Do you want to clear all input fields?',
			title3: 'This action will reset your form text.'
		};

		this.bsModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, backdrop: 'static', keyboard: false });
		
		this.bsModalRef.content.onClose.subscribe((isConfirmed: boolean) => {
			if (isConfirmed) {
				this.clearFields();
			}
		})
	}


	removeLookup(){
		const initialState = {
			title: '<span class="text-danger">Warning!</span>',
			title2: 'Are you sure you want to remove this overview?',
			title3: 'This data will be permanently deleted from the system.'
		};


		this.bsModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, backdrop: 'static', keyboard: false });
    
		this.bsModalRef.content.onClose.subscribe((isConfirmed: boolean) => {
			if (isConfirmed) {
				this.delete();
			}
		});
	}
}
