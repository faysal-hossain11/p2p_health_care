import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { LookupService } from '../../_core/service/lookup.service';
import dischargeTinyMceSettings from '../tinymceSettings';

@Component({
  selector: 'app-logo-story',
  templateUrl: './logo-story.component.html',
  styleUrl: './logo-story.component.css'
})
export class LogoStoryComponent implements OnInit {
	@ViewChild('logoStoryFileInput')
	private logoStoryFileInput?: ElementRef<HTMLInputElement>;

	public dischargeTinyMceSettings = dischargeTinyMceSettings;
	selectedLookupType: any;

	public imgSrc: any;
	public isDragging = false;

	public lookupObject: any = {
		orderNo: null,
		lookupType: null,
		lookupTitle: null,
		shortDescription: null,
		lookupDescription: null,
		mediaType: 'icon',
		icon: '',
		photo: null,
		activeStatus: 1,
	};

	bsModalRef?: BsModalRef;

	constructor(
		private toastr: ToastrService,
		private lookupService: LookupService,
		private modalService: BsModalService
	) { }

	ngOnInit(): void {
		this.getLookupType();
	}

	getLookupType() {
		this.lookupService.getLookupType().subscribe({
			next: (res: any) => {
				const logoStory = res?.aboutus?.find((x: any) => x?.lookupTypeName === 'The Story of Our Logo');
				if (!logoStory) {
					this.toastr.error('The Story of Our Logo lookup type is not configured');
					return;
				}

				this.selectedLookupType = logoStory;
				this.findLookupByType();
			},
			error: () => this.toastr.error('Unable to load The Story of Our Logo lookup type')
		});
	}

	private findLookupByType(): void {
		const reqObj = { lookupType: this.selectedLookupType.lookupType };
		this.lookupService.getByType(reqObj).subscribe({
			next: (res: any) => {
				const data = res?.data?.[0];

				if (data) {
					const { id, orderNo, lookupType, lookupTitle, moduleNo, mediaType, icon, shortDescription, lookupDescription, photo, photoId, activeStatus } = res?.data?.[0];
					this.lookupObject = { id, orderNo, lookupType, lookupTitle, moduleNo, mediaType: mediaType ? mediaType : 'icon', icon, shortDescription, lookupDescription, photo, photoId, activeStatus };
				} else {
					this.lookupObject = { ...this.lookupObject };
					this.lookupObject.moduleNo = this.selectedLookupType.moduleNo;
					this.lookupObject.lookupType = this.selectedLookupType.lookupType;
				}

				if (this.lookupObject && this.lookupObject.orderNo == null) this.lookupObject.orderNo = null;
				if (this.lookupObject?.activeStatus == null) this.lookupObject.activeStatus = 1;
			},
			error: () => {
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

				if (this.logoStoryFileInput?.nativeElement) {
					this.logoStoryFileInput.nativeElement.value = '';
				}
			};
		};
	}

	public fileChangeEvent(event: any): void {
		const file = event?.target?.files?.[0];
		this.handleFile(file);
	}

	public resetLogoStoryImage(): void {
		this.lookupObject.photo = null;
		this.imgSrc = null;
		if (this.logoStoryFileInput?.nativeElement) {
			this.logoStoryFileInput.nativeElement.value = '';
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

		if (!this.selectedLookupType) {
			this.toastr.warning('The Story of Our Logo lookup type is not configured');
			return;
		}

		if (!this.lookupObject.lookupTitle) {
			this.toastr.warning('Please Enter Title');
			return;
		}

		// if (!this.lookupObject.shortDescription) {
		// 	this.toastr.warning('Please Enter Short Description');
		// 	return;
		// }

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
					this.toastr.warning(res?.info?.message || 'Unable to create The Story of Our Logo');
				}
			},
			error: () => {
				this.toastr.error('Something went wrong while creating The Story of Our Logo');
			}
		});
	}

	private update(): void {
		const id = this.lookupObject?.id;
		if (!id) {
			this.toastr.warning('No Logo Story record available to update');
			return;
		}

		this.lookupService.update(this.lookupObject, id).subscribe({
			next: (res) => {
				if (res?.info?.success) {
					this.toastr.success(res.info.message);
					this.onAfterSaveSuccess();
				} else {
					this.toastr.warning(res?.info?.message || 'Unable to update The Story of Our Logo');
				}
			},
			error: () => {
				this.toastr.error('Something went wrong while updating The Story of Our Logo');
			}
		});
	}

	delete(): void {
		const id = this.lookupObject?.id;
		if (!id) {
			this.toastr.warning('No Logo Story record selected to delete');
			return;
		}

		this.lookupService.delete(id).subscribe({
			next: (res) => {
				if (res?.info?.success) {
					this.toastr.success(res.info.message);
					this.clearFields();
				} else {
					this.toastr.warning(res?.info?.message || 'Unable to delete The Story of Our Logo');
				}
			},
			error: () => {
				this.toastr.error('Something went wrong while deleting The Story of Our Logo');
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
	}

	makeFormEmpty() {
		const initialState = {
			title: 'Are you sure?',
			title2: 'Do you want to clear all input fields?',
			title3: 'This action will reset your form text.'
		};

		this.bsModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, backdrop: 'static', keyboard: false });
		this.bsModalRef.content.onClose.subscribe((isConfirmed: boolean) => {
			if (isConfirmed) this.clearFields();
		});
	}

	removeLookup() {
		const initialState = {
			title: '<span class="text-danger">Warning!</span>',
			title2: 'Are you sure you want to remove The Story of Our Logo section?',
			title3: 'This data will be permanently deleted from the system.'
		};

		this.bsModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, backdrop: 'static', keyboard: false });
		this.bsModalRef.content.onClose.subscribe((isConfirmed: boolean) => {
			if (isConfirmed) this.delete();
		});
	}


	extractIconClass(event: any) {
		const inputValue = event.target.value;
		
		const classRegex = /class=["'](.*?)["']/;
		const match = inputValue.match(classRegex);

		if (match && match[1]) {
			this.lookupObject.icon = match[1];
		} else {
			this.lookupObject.icon = inputValue;
		}
	}



}
