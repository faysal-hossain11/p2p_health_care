import { Component, OnInit } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddFaqComponent } from './add-faq/add-faq.component';
import { faqService } from '../_core/service/faq.service';
import { SweetToastService } from '../_core/service/sweet-toast.service';
import { CustomizeCookieService } from '../../service/customize-cookie.service';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import 'datatables.net';
import $ from 'jquery';

@Component({
	selector: 'app-faq',
	templateUrl: './faq.component.html',
	styleUrls: ['./faq.component.css'],
})
export class FaqComponent implements OnInit {
	faqTable: any;
	galleryTablelist: any;
	faqTableObj: any;
	dataParam: any = {};
	faqModalRef: BsModalRef | undefined;

	accessToken: any;
	selecteFaq: any;
	faqObject: any;

	constructor(
		private toastr: SweetToastService,
		private modalService: BsModalService,
		private faqService: faqService,
		private cookie: CustomizeCookieService
	) { }

	ngOnInit(): void {
		// let tokenInf: any = localStorage.getItem('tokenInfo');
		this.accessToken = this.cookie.get('accessToken');
		// const tokenInfo = JSON.parse(tokenInf);
		// if (tokenInfo && tokenInfo.accessToken) {
		//   this.accessToken = tokenInfo.accessToken;
		// }
		this.faqTableGrid();
	}

	faqTableGrid() {
		let that = this;
		this.faqTable = $('#faqTable');
		// $.fn.dataTable.ext.errMode = 'none';
		($.fn as any).dataTable.ext.errMode = 'none';
		this.faqTableObj = this.faqTable.DataTable({
			pagingType: 'full_numbers',
			pageLength: 10,
			serverSide: true,
			processing: true,
			ajax: {
				url: this.faqService.getDataTableUrl(),
				type: 'GET',
				data: function (sendData: any) {
					//sendData.dataParam = 2;
					//sendData.moduleNo = 2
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
					title: 'SL',
					data: 'id',
					width: '60px',
					visible: true,
					className: "text-center",
				},
				{
				title: 'Questions',
				data: 'question',
				name: 'question',
				visible: true,
				render: function (data: any) {
					if (data) {
						return `${data?.slice(0, 100)}...`;
					} else {
						return "";
					}
				},
				},
				{
					title: 'Answer',
					data: 'answerDescription',
					render: function (data: any) {
						if (!data) return "";

						// backend sends HTML string; show a plain-text preview
						const tmp = document.createElement('div');
						tmp.innerHTML = data;
						const text = (tmp.textContent || tmp.innerText || '').trim();

						if (!text) return "";
						return `${text.slice(0, 100)}...`;
					}
				},
				{
					width: '100px',
					className: 'text-center status',
					title: 'Status',
					data: 'activeStatus',
					render: function (data: any) {
						if (data == 1) {
							return '<span class="active">Active</span>'
						}
						else {
							return '<span class="inactive">Inactive </span>'
						}
					}
				},
			],
			responsive: true,
			select: true,
			autoWidth: true,
			rowCallback: (row: Node, data: any[] | Object) => {
				$(row)
					.off('click')
					.on('click', () => {
						$(this.faqTable).find('tr.selected').removeClass('selected');

						$(row).addClass('selected');

						this.selecDataRow(data);
					});
				return row;
			},
		});
	}

	selecDataRow(getVal: any) {
		this.selecteFaq = getVal;
		this.findFaqById();
	}

	findFaqById() {
		const reqObj = { id: this.selecteFaq.id };
		this.faqService.getById(reqObj).subscribe((res) => {
			this.faqObject = res.data ? res.data : {};
		});
	}

	selectLookType(token: any) {
		// console.log(token);

		if (token == 'A') {

		} 
		else if (token == 'U') {

		}
		else if (token == 'S') {

		}
		else { }
	}

	addFaqModal(): void {
		const initialState = {
			selecteFaq: null,
			token: 'A',
		};
		this.faqModalRef = this.modalService.show(AddFaqComponent, {
			class: 'modal-lg',
			initialState,
		});
		this.faqModalRef.content.onClose.subscribe((res: any) => {
			if (res) {
				this.faqTableObj.draw();
			}
		});
	}

	editFaqModal(): void {
		if (!this.faqObject) {
			this.toastr.warning('Please select a Faq');
			return;
		}

		const initialState = {
			selectedFaq: this.faqObject,
			token: 'E',
		};
		this.faqModalRef = this.modalService.show(AddFaqComponent, {
			class: 'modal-lg',
			initialState,
		});
		this.faqModalRef.content.onClose.subscribe((res: any) => {
			if (res) {
				this.faqTableObj.draw();
			}
		});
	}

	deleteFaq() {
		const initialState = {
			title: 'Do you want to delete',
		};

		if (!this.faqObject) {
			this.toastr.warning('Please select a faq');
			return;
		}

		if (this.faqObject) {
			this.faqModalRef = this.modalService.show(ConfirmationDialogComponent, {
				initialState,
				class: 'modal-md',
			});

			this.faqModalRef.content.onClose.subscribe((res: any) => {
				if (res) {
					this.faqService.delete(this.faqObject.id).subscribe({
						next: (res) => {
							if (res.info.success) {
								this.toastr.success(res.info.message);
								this.faqTableObj.draw();
								this.faqObject = null;
								this.selecteFaq = null;
							} else {
								this.toastr.error('response was not successful', res);
							}
						},
						error: (error) => {
							this.toastr.error(res.message);
						},
					});
				}
			});
		}
	}
}
