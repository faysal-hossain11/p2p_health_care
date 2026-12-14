import { Component, OnInit } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { SweetToastService } from '../_core/service/sweet-toast.service';
import { AuthService } from '../../service/auth.service';
import { CustomizeCookieService } from '../../service/customize-cookie.service';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { DoctorService } from '../_core/service/doctor.service';
import { AddDoctorComponent } from './add-doctor/add-doctor.component';
import { DepartmentService } from '../_core/service/department.service';
import 'datatables.net';
import $ from 'jquery';

@Component({
	selector: 'app-doctor-list',
	templateUrl: './doctor-list.component.html',
	styleUrls: ['./doctor-list.component.css']
})
export class DoctorListComponent implements OnInit {

	doctorsTable: any;
	doctorsTablelist: any;
	doctorsTableObj: any;
	dataParam: any = {};
	doctbsModalRef: BsModalRef | undefined;
	doctorList: any = [];
	selectedDoctor: any;
	selectedIndex: any;
	doctorObject: any;
	accessToken: any = null;
	departmentList: any;

	constructor(
		private toastr: SweetToastService,
		private modalService: BsModalService,
		private doctorService: DoctorService,
		private authService: AuthService,
		private departmentService: DepartmentService

	) { }

	ngOnInit(): void {
		this.accessToken = this.authService.getAccessToken();
		this.doctorsTableGrid();
		this.getDepartmentGrid();
	}

	doctorsTableGrid() {

		let that = this;
		this.doctorsTablelist = $('#doctors-table');
		// $.fn.dataTable.ext.errMode = 'none';
		($.fn as any).dataTable.ext.errMode = 'none';

		this.doctorsTableObj = this.doctorsTablelist.DataTable({
			pagingType: 'full_numbers',
			pageLength: 10,
			serverSide: true,
			processing: true,
			ajax: {
				url: this.doctorService.getDoctorDataTableUrl(),
				type: 'GET',
				data: function (sendData: any) {
					sendData.dataParam = null;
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
					title: 'ID',
					data: 'id',
					visible: false
				},
				{
					with: '120px',
					title: 'Picture',
					data: 'photo',
					render: function (data: any) {
						if (data) {
							return '<div><img src="' + data + '" width="50px" height="50px" class="rounded-circle boder avater-patient-list"></div>';
						} else {
							return '';
						}
					}
				},
				{
					title: 'Online Slot',
					data: 'onlineSlot',
					visible: true
				},
				{
					title: 'Doctor Name',
					data: 'doctorName',
					name: 'doctorName',
				},
				{
					title: 'Speciality',
					data: 'speciality',
					name: 'speciality'
				},
				{
					title: 'Designation',
					data: 'designation',
					name: 'designation',
				},
				{
					width: '300px',
					title: 'Degree',
					data: 'degree1',
					render: function (data: any, type: any, row: any) {

						return `<div class="desc-container">
              <div class="description">${data}</div>
              <span class="read-more-btn btn btn-link">Read more..</span>
            </div>`;
					}
				},
				{
					title: 'Department',
					data: 'department',
					name: 'department',
				},
				{
					width: '110px',
					title: 'Online Doctor',
					data: 'onlineDoctor',
					name: 'onlineDoctor',
					className: "text-center status",
					render: function (data: any) {
						if (data === true) {
							return '<span class="active"><i class="fa-solid fa-check"></i></span>'
						} else {
							return '<span class="inactive">❌</span>'
						}
					}
				},
				{
					title: 'Mobile',
					data: 'mobileNo',
					name: 'mobileNo',
				}

			],
			responsive: true,
			select: true,
			autoWidth: true,
			rowCallback: (row: Node, data: any[] | Object) => {
				// $('td', row).bind('click', () => {
				// 	that.selecDataRow(data);
				// });
				// return row;

				$(row).off('click').on('click', () => {

					$(this.doctorsTablelist).find('tr.selected').removeClass('selected');

					$(row).addClass('selected');

					this.selecDataRow(data);
				});


				return row;
			}
		});
	}

	selecDataRow(getVal: any) {
		this.selectedDoctor = getVal;
		this.getDoctorById();
	}

	getDoctorById() {
		const reqObj = { id: this.selectedDoctor.id };

		this.doctorService.getDoctorById(reqObj).subscribe(
			res => {
				this.doctorObject = res.data ? res.data : {};
			},
			(err: any) => {
				alert(err.error.error.message)
			}
		)
	}

	// get deaprtment
	getDepartmentGrid() {
		this.departmentService.getDepartmentGrid({}).subscribe(
			res => {
				this.departmentList = res.data.rows ? res.data.rows : [];
			}
		)
	}


	addDoctorModal(): void {
		const initialState = {
			selectedDoctor: null,
			token: 'A'
		};
		this.doctbsModalRef = this.modalService.show(AddDoctorComponent, { class: 'modal-lg', initialState });
		this.doctbsModalRef.content.onClose.subscribe(
			(res: any) => {
				if (res) {
					// console.log("on close", res)
					this.doctorsTableObj.draw();
				}
			}
		)
	}

	editDoctorModal(): void {

		if (!this.doctorObject) {
			this.toastr.warning('Please select a Doctor');
			return;
		}
		const initialState = {
			selectedDoctor: this.doctorObject,
			token: 'E'
		};
		this.doctbsModalRef = this.modalService.show(AddDoctorComponent, { class: 'modal-lg', initialState });
		this.doctbsModalRef.content.onClose.subscribe(
			(res: any) => {
				// console.log("update on close", res)
				if (res) {
					this.doctorsTableObj.draw();
					this.doctorObject = null;
					this.selectedDoctor = null;
					this.selectedIndex = null;
				}
			}
		)
	}

	deleteDoctor() {
		const initialState = {
			title: 'Do you want to delete?',
		};

		if (!this.doctorObject) {
			this.toastr.warning('Please select a Doctor');
			return;
		}
		if (this.doctorObject) {
			this.doctbsModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, class: 'modal-md' });

			this.doctbsModalRef.content.onClose.subscribe((res: any) => {
				if (res) {
					this.doctorService.delete(this.doctorObject.id).subscribe(
						{
							next: (res) => {
								if (res.info.success) {
									this.toastr.success(res.info.message);
									this.doctorsTableObj.draw();
									this.doctorObject = null;
									this.selectedDoctor = null;
									this.selectedIndex = null;

								} else {
									this.toastr.error("response was not successful", res);

								}
							}, error: (error) => {
								this.toastr.error(res.message);
							}
						});
				}
			})
		}

	}
}
