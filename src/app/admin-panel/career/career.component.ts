import { Component, OnInit, Injector, ElementRef, ViewChild } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { CareerService } from '../_core/service/career.service'; 
import { CustomizeCookieService } from '../../service/customize-cookie.service';
import { AddCareerComponent } from './add-career/add-career.component';

import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { ToastrService } from 'ngx-toastr';
import { SweetToastService } from '../_core/service/sweet-toast.service';
import { AuthService } from '../../service/auth.service';
import { AddBannerComponent } from '../banner/add-banner/add-banner.component';
import dischargeTinyMceSettings from '../company/tinymceSettings';
import { LookupService } from '../_core/service/lookup.service';

@Component({
	selector: 'app-career',
	templateUrl: './career.component.html',
	styleUrls: ['./career.component.css']
})
export class CareerComponent {
	
  careerTable: any;
  careerTablelist: any;
  careerTableObj: any;
  dataParam: any = {};
  careerModalRef: BsModalRef | undefined;
  accessToken: any;
  selectedCareer: any;
  careerObject: any;





  @ViewChild('careerFileInput')
	private careerFileInput?: ElementRef<HTMLInputElement>;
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
    private toastr: SweetToastService,
    private modalService: BsModalService,
    private careerService: CareerService,
    private authService: AuthService,
    private lookupService: LookupService,

  ) { }

  ngOnInit(): void {
    this.accessToken = this.authService.getAccessToken();
    let tokenInf: any = localStorage.getItem('tokenInfo');
    const tokenInfo = JSON.parse(tokenInf);
    if (tokenInfo && tokenInfo.accessToken) {
      this.accessToken = tokenInfo.accessToken;
    }
    this.careerTableGrid();

    this.getLookupType();
  }

  careerTableGrid() {
    const that = this;
    this.careerTable = $('#careerTable');

    // $.fn.dataTable.ext.errMode = 'none';
    ($.fn as any).dataTable.ext.errMode = 'none';

    this.careerTableObj = this.careerTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: {
        url: this.careerService.getDataTableUrl(),
        type: 'GET',
        data: function (sendData: any) {
          sendData.dataParam = 2;
          sendData.moduleNo = 2
        },
        beforeSend: function (xhr: any) {
          xhr.setRequestHeader('x-access-token', that.accessToken);
          xhr.setRequestHeader('Content-Type', "application/json");
        },
        dataSrc: function (response: any) {
          response.draw = response.obj.draw;
          response.recordsTotal = response.obj.recordsTotal;
          response.recordsFiltered = response.obj.recordsFiltered;
          return response.obj.data;
        },
        error: function (request: any) {
          // console.log('request.responseText', request.responseText);
        }
      },
      'order': [[2, 'asc']],
      columns: [
        {
          title: 'SL',
          width: '60px',
          data: 'id',
          class: 'text-center',
          visible: true
        },
        {
          title: 'Career Title',
          data: 'careerTitle',
          visible: true,
          render: function (data: any) {
            if (data) {
              return `${data?.slice(0, 100)}...`;
            }
            return "";
          }
        },
        {
          width: '150px',
          title: 'Deadline',
          data: 'deadline',
          className: "text-center",
          visible: true
        },
        {
          width: '350px',
          title: 'Short Description',
          data: 'shortDesc',
          visible: true,
          render: function (data: any) {
            if (data) {
              return `${data?.slice(0, 100)}...`;
            }
            return "";
          }
        },
        {
          width: '350px',
          title: 'Description',
          data: 'description',
          visible: true,
          render: function (data: any) {
            if (data) {
              return `${data?.slice(0, 100)}...`;
            }
            return "";
          }
        },
        {
          title: 'Department',
          data: 'department',
          visible: true
        },
        {
          width: '60px',
          className: "text-center",
          title: 'Order',
          data: 'order',
          visible: true
        },
        {
          width: '100px',
          className: "text-center status",
          title: 'Status',
          data: 'isActive',
          render: function (data: any) {
            if (data == 1) {
              return '<span class="active">Active</span>'
            } else {
              return '<span class="inactive">Inactive </span>'
            }
          }
        },

      ],
      responsive: true,
      select: true,
      autoWidth: true,
      rowCallback: (row: Node, data: any[] | object) => {
        // $('td', row).bind('click', () => {
        //   that.selecDataRow(data);
        // });

        $(row).off('click').on('click', () => {

          $(this.careerTable).find('tr.selected').removeClass('selected');

          $(row).addClass('selected');

          this.selecDataRow(data);
        });


        return row;
      }
    });
  }

  selecDataRow(getVal: any) {
    this.selectedCareer = getVal;
    this.findCareerById();
  }

  findCareerById() {
    const reqObj = { id: this.selectedCareer.id };
    this.careerService.getById(reqObj).subscribe(
      res => {
        this.careerObject = res.data ? res.data : {};
      }
    )
  }

  selectLookType(token: any) {
    // console.log(token);

    if (token == 'A') {

    } else if (token == 'U') {

    } else if (token == 'S') {

    } else {

    }

  }

  addCareerModal(): void {
    const initialState = {
      selectedCareer: null,
      token: 'A'
    };
    this.careerModalRef = this.modalService.show(AddCareerComponent, { class: 'modal-lg', initialState });
    this.careerModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.careerTableObj.draw();
        }
      }
    )
  }

  editCareerModal(): void {

    if (!this.careerObject) {
      this.toastr.warning('Please select a career item');
      return;
    }

    const initialState = {
      selectedCareer: this.careerObject,
      token: 'E'
    };
    this.careerModalRef = this.modalService.show(AddCareerComponent, { class: 'modal-lg', initialState });
    this.careerModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.careerTableObj.draw();
        }
      }
    )
  }




  deleteCareer() {

    const initialState = {
      title: 'Do you want to delete?'
    };

    if (!this.careerObject) {
      this.toastr.warning('Please select a Item');
      return;
    }

    if (this.careerObject) {

      this.careerModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, class: 'modal-md' });

      this.careerModalRef.content.onClose.subscribe((res: any) => {
        if (res) {
          this.careerService.delete(this.careerObject.id).subscribe(
            {
              next: (res) => {

                if (res.info.success) {
                  this.toastr.success(res.info.message);
                  this.careerTableObj.draw();
                  this.careerObject = null;
                  this.selectedCareer = null;
                } else {
                  this.toastr.error("response was not successful", res);
                }
              }, error: (error) => {
                this.toastr.error(res.message);
              }
            }
          );
        }
      })
    }
  }










  // career Overview Form Data
  
  getLookupType() {
		this.lookupService.getLookupType().subscribe({
			next: (res: any) => {
				const mission = res?.career?.find((x: any) => x?.lookupTypeName === 'Career');
				this.selectedLookupType = mission ?? res?.career?.[0] ?? {};
				this.findLookupByType();
			}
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

				if (this.careerFileInput?.nativeElement) {
					this.careerFileInput.nativeElement.value = '';
				}
			};
		};
	}

	public fileChangeEvent(event: any): void {
		const file = event?.target?.files?.[0];
		this.handleFile(file);
	}

	public resetMissionImage(): void {
		this.lookupObject.photo = null;
		this.imgSrc = null;
		if (this.careerFileInput?.nativeElement) {
			this.careerFileInput.nativeElement.value = '';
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
					this.toastr.warning(res?.info?.message || 'Unable to create mission');
				}
			},
			error: () => {
				this.toastr.error('Something went wrong while creating mission');
			}
		});
	}

	private update(): void {
		const id = this.lookupObject?.id;
		if (!id) {
			this.toastr.warning('No mission record available to update');
			return;
		}

		this.lookupService.update(this.lookupObject, id).subscribe({
			next: (res) => {
				if (res?.info?.success) {
					this.toastr.success(res.info.message);
					this.onAfterSaveSuccess();
				} else {
					this.toastr.warning(res?.info?.message || 'Unable to update mission');
				}
			},
			error: () => {
				this.toastr.error('Something went wrong while updating mission');
			}
		});
	}

	delete(): void {
		const id = this.lookupObject?.id;
		if (!id) {
			this.toastr.warning('No mission record selected to delete');
			return;
		}

		this.lookupService.delete(id).subscribe({
			next: (res) => {
				if (res?.info?.success) {
					this.toastr.success(res.info.message);
					this.clearFields();
				} else {
					this.toastr.warning(res?.info?.message || 'Unable to delete mission');
				}
			},
			error: () => {
				this.toastr.error('Something went wrong while deleting mission');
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
			if (isConfirmed) {
				this.clearFields();
			}
		});
	}

	removeLookup() {
		const initialState = {
			title: '<span class="text-danger">Warning!</span>',
			title2: 'Are you sure you want to remove this mission?',
			title3: 'This data will be permanently deleted from the system.'
		};

		this.bsModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, backdrop: 'static', keyboard: false });

		this.bsModalRef.content.onClose.subscribe((isConfirmed: boolean) => {
			if (isConfirmed) {
				this.delete();
			}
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