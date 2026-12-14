import { Component, OnDestroy, OnInit } from '@angular/core';
import { AddGalleryComponent } from './add-gallery/add-gallery.component';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { GallaryService } from '../_core/service/gallary.service';
import { CustomizeCookieService } from '../../service/customize-cookie.service';
import { SweetToastService } from '../_core/service/sweet-toast.service';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import 'datatables.net';
import $ from 'jquery';
import { Subscription } from 'rxjs';

@Component({
	selector: 'app-gallery',
	templateUrl: './gallery.component.html',
	styleUrls: ['./gallery.component.css'],
})
export class GalleryComponent implements OnInit, OnDestroy {
	private subscriptions: Subscription = new Subscription();

	galleryTable: any;
	galleryTablelist: any;
	galleryTableObj: any;
	dataParam: any = {};
	galleryModalRef: BsModalRef | undefined;

	accessToken: any;
	selectedMedia: any;
	mediaObject: any;

	constructor(
		private toastr: SweetToastService,
		private modalService: BsModalService,
		private gallaryService: GallaryService,
		private cookie: CustomizeCookieService,
	) { }

	ngOnInit(): void {
		//let tokenInf: any = localStorage.getItem('tokenInfo');

		this.accessToken = this.cookie.get('accessToken');
		// console.log('token', this.accessToken);
		// const tokenInfo = JSON.parse(tokenInf);
		// if (tokenInfo && tokenInfo.accessToken) {
		//   this.accessToken = tokenInfo.accessToken;
		// }
		this.galleryTableGrid();
	}
	galleryTableGrid() {
		let that = this;
		this.galleryTable = $('#galleryTable');
		// $.fn.dataTable.ext.errMode = 'none';
		($.fn as any).dataTable.ext.errMode = 'none';

		this.galleryTableObj = this.galleryTable.DataTable({
			pagingType: 'full_numbers',
			pageLength: 10,
			serverSide: true,
			processing: true,
			ajax: {
				url: this.gallaryService.getDataTableUrl(),
				type: 'GET',
				data: function (sendData: any) {
					sendData.dataParam = null;
				},
				beforeSend: function (xhr: any) {
					xhr.setRequestHeader('x-access-token', that.accessToken);
					xhr.setRequestHeader('Content-Type', 'application/json');
				},
				dataSrc: function (response: any) {
					response.draw = response.obj.draw;
					response.recordsTotal = response.obj.recordsTotal;
					response.recordsFiltered = response.obj.recordsFiltered;
					return response.obj.data;
				},
				error: function (request: any) {
					// console.log('request.responseText', request.responseText);
				},
			},
			order: [[2, 'asc']],
			columns: [
				{
					title: 'ID',
					data: 'id',
					visible: false,
				},
				{
					width: '120px',
					title: 'Media Type',
					data: 'mediaType',
					name: 'mediaType',
					className: 'text-start',
					render: function (data: any) {
						if (data == 'video') {
							return '<i class="bi bi-camera-reels me-1 fs-6"></i> Video';
						} else {
							return '<i class="bi bi-camera me-1 fs-6"></i> Photo';
						}
					},
				},
				{
					title: 'Title',
					data: 'mediaTitle',
					name: 'mediaTitle',
				},
				{
					title: 'Video',
					data: 'isYoutube',
					visible: false,
				},
				{
					title: 'photo',
					data: 'photo',
					visible: false,
				},
				{
					width: '150px',
					className: "text-center",
					title: 'Media',
					data: 'video',
					render: function (data: any, type: any, row: any) {
						// console.log("row", row)
						if (row.mediaType == 'video') {
							const isYoutubeUrl = row.video && /youtu\.?be/.test(row.video);

							if (row.isYoutube == 1 || isYoutubeUrl) {
								const embedUrl = that.getYoutubeEmbedUrl(row.video);
								return '<iframe width="100%" height="50" src="' + embedUrl + '" frameborder="0" allowfullscreen style="width: 180px!important; height: 100px!important;"></iframe>';
							} else {
								return '<video class="video-frame" src="' + that.gallaryService.playVideoById({ videoName: row.video }) + '" controls crossorigin="anonymous" style="width: 180px!important; height: 100px!important;"></video>';
							}
						} else {
							return '<img src="' + row.photo + '" style="width: 180px!important; height: 100px!important;" class="rounded">';
						}
					}
				},


				
				// {
				// 	width: '150px',
				// 	className: 'text-center',
				// 	title: 'Photo',
				// 	data: 'photo',
				// 	render: function (data: any, type: any, row: any) {
				// 		if (data) {
				// 			return (
				// 				'<img src="' +
				// 				data +
				// 				'" style="width: 120px!important; height: 50px!important;" class="rounded">'
				// 			);
				// 		}
				// 		return '';
				// 	},
				// },
				// {
				// 	width: '150px',
				// 	className: 'text-center',
				// 	title: 'Video',
				// 	data: 'video',
				// 	render: function (data: any, type: any, row: any) {
				// 		// banner-like image sizing for photo preview
				// 		if (row.mediaType == 'video') {
				// 			if (row.isYoutube == 1) {
				// 				return (
				// 					'<iframe  width="100%" height="50" src="' +
				// 					row.video +
				// 					'" frameborder="0" allowfullscreen style="width: 120px!important; height: 50px!important;"></iframe>'
				// 				);
				// 			} else {
				// 				return (
				// 					'<video class="video-frame" src="' +
				// 					that.gallaryService.playVideoById({ videoName: row.video }) +
				// 					'" controls crossorigin="anonymous" style="width: 120px!important; height: 50px!important;"> </video>'
				// 				);
				// 			}
				// 		} else {
				// 			return 'N/A';
				// 		}
				// 	},
				// },
				{
					width: '100px',
					className: 'text-center status',
					title: 'Status',
					data: 'activeStatus',
					render: function (data: any) {
						return data == 1
							? '<span class="active">Active</span>'
							: '<span class="inactive">Inactive</span>';
					},
				},
			],
			responsive: true,
			select: true,
			autoWidth: true,
			rowCallback: (row: Node, data: any[] | Object) => {
				$(row)
					.off('click')
					.on('click', () => {
						$(this.galleryTable).find('tr.selected').removeClass('selected');

						$(row).addClass('selected');

						this.selecDataRow(data);
					});

				return row;
			},
		});
	}

	getYoutubeEmbedUrl(url: string): string {
		const shortMatch = url.match(/youtu\.be\/([^?&]+)(?:\?t=(\d+))?/);
		const longMatch = url.match(/[?&]v=([^&]+)/);
		const timeMatch = url.match(/[?&]t=(\d+)/);
		const videoId = shortMatch?.[1] || longMatch?.[1];
		const start = shortMatch?.[2] || timeMatch?.[1];
		if (!videoId) return url;
		return `https://www.youtube.com/embed/${videoId}${start ? '?start=' + start : ''}`;
	}

	selecDataRow(getVal: any) {
		this.selectedMedia = getVal;
		this.getGallaryById();
	}

	getGallaryById() {
		const reqObj = { id: this.selectedMedia.id };
		this.gallaryService.getById(reqObj).subscribe((res) => {
			this.mediaObject = res.data ? res.data : {};
		});
	}

	addGalleryModal(): void {
		const initialState = {
			selectedMedia: null,
			token: 'A',
		};
		this.galleryModalRef = this.modalService.show(AddGalleryComponent, {
			class: 'modal-lg',
			initialState,
		});
		this.subscriptions.add(
			this.galleryModalRef.content.onClose.subscribe((res: any) => {
				if (res) {
					this.galleryTableObj.draw();
				}
			}),
		);
	}

	editGalleryModal(): void {
		if (!this.mediaObject) {
			this.toastr.warning('Please select a Item');
			return;
		}

		const initialState = {
			selectedMedia: this.mediaObject,
			token: 'E',
		};
		this.galleryModalRef = this.modalService.show(AddGalleryComponent, {
			class: 'modal-lg',
			initialState,
		});
		this.subscriptions.add(
			this.galleryModalRef.content.onClose.subscribe((res: any) => {
				if (res) {
					this.galleryTableObj.draw(true);
				}
			}),
		);
	}

	deleteGalleryModal() {
		const initialState = {
			title: 'Do you want to delete?',
		};

		if (!this.mediaObject) {
			this.toastr.warning('Please select a Item');
			return;
		}

		if (this.mediaObject) {
			this.galleryModalRef = this.modalService.show(
				ConfirmationDialogComponent,
				{ initialState, class: 'modal-md' },
			);

			this.subscriptions.add(
				this.galleryModalRef.content.onClose.subscribe((res: any) => {
					if (res) {
						this.gallaryService.delete(this.mediaObject.id).subscribe({
							next: (res) => {
								if (res.info.success) {
									this.toastr.success(res.info.message);
									this.galleryTableObj.draw();
									this.mediaObject = null;
									this.selectedMedia = null;
								} else {
									this.toastr.error('response was not successful', res);
								}
							},
							error: (error) => {
								this.toastr.error(res.message);
							},
						});
					}
				}),
			);
		}
	}

	ngOnDestroy(): void {
		this.subscriptions.unsubscribe();
	}
}
