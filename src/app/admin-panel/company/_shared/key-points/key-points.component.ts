import { Component, ElementRef, Input, ViewChild } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { KeyPointsService } from '../../../_core/service/key-points.service';
import { ConfirmationDialogComponent } from '../../../../shared/components/confirmation-dialog/confirmation-dialog.component';

@Component({
  selector: 'app-key-points',
  templateUrl: './key-points.component.html',
  styleUrl: './key-points.component.css',
})
export class KeyPointsComponent {
  @Input() lookupId: any;
  @Input() lookupTypeNo: any;
  @ViewChild('keyPointFileInput')
  private keyPointFileInput?: ElementRef<HTMLInputElement>;


  bsModalRef?: BsModalRef;
  selectedLookupType: any;

  public keyObject: any = {
    orderNo: null,
    lookupId: null,
    lookupType: null,
    keyTitle: null,
    shortDescription: null,
    icon: '',
    photo: null,
    photoId: null,
    activeStatus: 1,
  };

  keyObjectGrid:any;

  constructor(
    private toastr: ToastrService,
    private keyPointsService: KeyPointsService,
    private modalService: BsModalService,
  ) {}

  ngOnInit(): void {
    this.keyObject.lookupId = this.lookupId;
    this.keyObject.lookupType = this.lookupTypeNo;

    if(this.lookupId){
      this.getKeyGridById();
    }

  }

  extractIconClass(event: any) {
    const inputValue = event.target.value;

    const classRegex = /class=["'](.*?)["']/;
    const match = inputValue.match(classRegex);

    if (match && match[1]) {
      this.keyObject.icon = match[1];
    } else {
      this.keyObject.icon = inputValue;
    }
  }

  private handleImageFile(file: File | null | undefined): void {
    if (!file) return;

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      this.toastr.warning('Please select a JPG or PNG image');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        this.toastr.error('Unable to read the selected image');
        return;
      }

      const image = new Image();
      image.onload = () => {
        this.keyObject.photo = reader.result;
        if (this.keyPointFileInput?.nativeElement) {
          this.keyPointFileInput.nativeElement.value = '';
        }
      };
      image.onerror = () => this.toastr.error('Unable to load the selected image');
      image.src = reader.result;
    };
    reader.onerror = () => this.toastr.error('Unable to read the selected image');
    reader.readAsDataURL(file);
  }

  public fileChangeEvent(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    this.handleImageFile(file);
  }

  public resetKeyPointImage(): void {
    this.keyObject.photo = null;
    this.keyObject.photoId = null;
    if (this.keyPointFileInput?.nativeElement) {
      this.keyPointFileInput.nativeElement.value = '';
    }
  }

  public onImageDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  public onImageDrop(event: DragEvent): void {
    event.preventDefault();
    this.handleImageFile(event.dataTransfer?.files?.[0]);
  }

  onKeyPointsSave(): void {
    if (!this.keyObject) return;

    if (!this.keyObject.icon) {
      this.toastr.warning('Please Enter the Icon');
      return;
    }

    // if (!this.keyObject.shortDescription) {
    //   this.toastr.warning('Please Enter Short Description');
    //   return;
    // }

    if (this.keyObject?.id) {
      this.onKeyPointsUpdate();
    } else {
      this.onKeyPointsCreate();
    }
  }




  private onKeyPointsCreate(): void {
    this.keyPointsService.create(this.keyObject).subscribe({
      next: (res) => {
        if (res?.info?.success) {
          this.toastr.success(res.info.message);
          this.getKeyGridById();
        } else {
          this.toastr.warning(res?.info?.message || 'Unable to create Key Point');
        }
      },
      error: () => {
        this.toastr.error('Something went wrong while creating Key Point');
      },
    });
  }




  private onKeyPointsUpdate(): void {
    const id = this.keyObject?.id;
    if (!id) {
      this.toastr.warning('No Key Point record available to update');
      return;
    }

    this.keyPointsService.update(this.keyObject, id).subscribe({
      next: (res) => {
        if (res?.info?.success) {
          this.toastr.success(res.info.message);
          this.getKeyGridById();
        } else {
          this.toastr.warning(res?.info?.message || 'Unable to update Key Point');
        }
      },
      error: () => {
        this.toastr.error('Something went wrong while updating Key Point');
      },
    });
  }



  // private getKeyGrid(): void {
	// 	this.keyPointsService.getGrid({}).subscribe({
	// 		next: (res: any) => {
  //       this.keyObjectGrid = res?.data?.rows ? res?.data?.rows : [];
	// 		},
	// 		error: () => {
	// 			this.keyPointsService = this.keyPointsService ?? {};
	// 		}
	// 	});
	// }

   private getKeyGridById(): void {
		this.keyPointsService.getGridById({id:this.lookupId}).subscribe({
			next: (res: any) => {
        this.keyObjectGrid = res?.data?.rows ? res?.data?.rows : [];
        this.clearForm();
			},
			error: () => {
				this.keyPointsService = this.keyPointsService ?? {};
			}
		});
	}



  keyPointEdit(id: number){
    this.keyPointsService.getById({id}).subscribe({
			next: (res: any) => {
        this.keyObject = res.data;
        // this.clearForm();
			},
			error: () => {
				this.keyPointsService = this.keyPointsService ?? {};
			}
		});
  }

  keyPointRemove(id: number) {
		const initialState = {
			title: '<span class="text-danger">Warning!</span>',
			title2: 'Are you sure you want to remove this Key Point?',
			title3: 'This data will be permanently deleted from the system.'
		};

		this.bsModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, backdrop: 'static', keyboard: false });
		this.bsModalRef.content.onClose.subscribe((isConfirmed: boolean) => {
			if (isConfirmed) this.delete(id);
		});
	}


  delete(id: number): void {
		// const id = this.keyObject?.id;
		if (!id) {
			this.toastr.warning('No vision record selected to delete');
			return;
		}

		this.keyPointsService.delete(id).subscribe({
			next: (res) => {
				if (res?.info?.success) {
					this.toastr.success(res.info.message);
					this.clearForm();
          this.getKeyGridById();
				} else {
					this.toastr.warning(res?.info?.message || 'Unable to delete Key Point');
				}
			},
			error: () => {
				this.toastr.error('Something went wrong while deleting Key Point');
			}
		});
	}


  makeFormEmpty() {
    const initialState = {
      title: 'Are you sure?',
      title2: 'Do you want to clear all input fields?'
    };

    this.bsModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, backdrop: 'static', keyboard: false });
    this.bsModalRef.content.onClose.subscribe((isConfirmed: boolean) => {
      if (isConfirmed) this.clearForm();
    });
  }

  clearForm(){
    // Reset to "create" mode so the next save adds a new record instead of updating the last edited one
    this.keyObject = {
      orderNo: null,
      lookupId: this.lookupId,
      lookupType: this.lookupTypeNo,
      keyTitle: null,
      shortDescription: null,
      icon: '',
      photo: null,
      photoId: null,
      activeStatus: 1,
    };
    if (this.keyPointFileInput?.nativeElement) {
      this.keyPointFileInput.nativeElement.value = '';
    }
  }
}
