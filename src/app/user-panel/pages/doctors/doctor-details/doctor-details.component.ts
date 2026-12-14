import { Component, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { CompanyInfoService } from '../../../services/companyInfo.service';
import { NavigationService } from '../../../services/navigation.service';
import { SpecialistListService } from '../../../services/specialist-list.service';
import { BookingDoctorModalComponent } from '../booking-doctor-modal/booking-doctor-modal.component';
import moment from 'moment';

@Component({
	selector: 'app-doctor-details',
	templateUrl: './doctor-details.component.html',
	styleUrl: './doctor-details.component.css'
})
export class DoctorDetailsComponent implements OnInit {
	doctorNo: string | null = null;
	doctorInfo: any;
	profileImgURL: any;
	scheduleStatusList: any[] = [];
	offDaysList: any = [];
	offDayList: any = [];
	appointmentDate: Date = new Date();
	urls: any;
	bsModalRef: BsModalRef | undefined;
	consultationFee: any = '0';

	constructor(
		private activatedRoute: ActivatedRoute,
		private sanitizer: DomSanitizer,
		private companyInfoService: CompanyInfoService,
		private navigationService: NavigationService,
		private specialistListService: SpecialistListService,
		private modalService: BsModalService,
		private router: Router,
	) {
		this.activatedRoute.paramMap.subscribe(params => {
			const slug = params.get('slug');
			this.doctorNo = this.activatedRoute.snapshot.paramMap.get('doctorNo');
			// console.log(slug, this.doctorNo);

		});
	}

	ngOnInit(): void {
		this.loadUrlsFromStorage();

		const navigation = this.router.getCurrentNavigation();
		const autoOpenBooking = navigation?.extras?.state?.['autoOpenBooking'];

		if (autoOpenBooking && this.doctorNo) {
			setTimeout(() => {
				this.bookAppointment(this.doctorNo);
			}, 500);
		}
	}

	loadUrlsFromStorage() {
		const storedData = localStorage.getItem('urls');

		if (storedData) {
			try {
				this.urls = JSON.parse(storedData);
			}
			catch (error) {
				this.getUrls();
			}
		}
		else {
			this.getUrls();
		}

		this.getDoctorInfo();
		this.getDoctorSchedule();
		// this.getConsultationFee();
	}

	getDoctorSchedule() {
		if (!this.urls || !this.doctorNo) {
			return;
		}

		this.specialistListService
			.getDoctorSchedules(this.doctorNo, this.urls)
			.subscribe(
				(res: any) => {
					this.scheduleStatusList = Array.isArray(res) ? res : res?.items || [];
					// console.log('this.scheduleStatusList', this.scheduleStatusList);
				},
				(error: any) => {
					console.error('Error fetching schedule:', error);
				}
			);
	}

	getConsultationFee() {
		if (!this.urls || !this.doctorNo) {
			return;
		}

		this.specialistListService
			.getConsultationFee(this.doctorNo, 1, 1, this.urls)
			.subscribe({
				next: (res: any) => {
					if (res && res.obj != null) {
						this.consultationFee = res.obj;
					}
				},
				error: (err: any) => {
					console.error('get consultation fee error: ', err);
				},
			});
	}

	getUrls() {
		this.navigationService.getUrlFromJson().subscribe({
			next: (resp) => {
				if (resp.success && resp.urls) {
					this.urls = resp.urls;
					localStorage.setItem('urls', JSON.stringify(resp.urls));
					this.getDoctorSchedule();
					// this.getConsultationFee();
				}
			}
		})
	}

	// getUrls() {
	// 	this.navigationService.getUrlFromJson().subscribe(
	// 		resp => {
	// 			if (resp.success && resp.urls) {
	// 				this.urls = resp.urls
	// 			}
	// 		}
	// 	)
	// }




	getDoctorInfo() {
		const reqObj = {
			'doctorNo': this.doctorNo
		}


		// this.urls

		this.companyInfoService.getDoctorInfo(reqObj, this.urls).subscribe(
			(res: any) => {
				this.doctorInfo = res.obj;
				// console.log("this.doctorInfo", this.doctorInfo);
				// this.doctorInfo.doctorPhoto ? this.profileImgURL = this.sanitizer.bypassSecurityTrustResourceUrl("data:image/*;base64," + this.doctorInfo.doctorPhoto) : this.profileImgURL = null;
				//   this.initFee = this.doctorInfo.opdConsultationFee;
				// this.getDoctorSchedule();
				//   this.getDoctorScheduleWithRange();
			},
			(err: any) => {
				console.error("get doctor error: ", err);
			}
		)
	}


	getDoctorScheduleWithRange() {
		const reqObj = {
			'doctorNos': this.doctorNo,
			'scheduleDate': moment(this.appointmentDate).format('DD/MM/YYYY'),
		}

		this.companyInfoService.getDoctorScheduleWithRange(reqObj).subscribe(
			(res: any) => {
				this.scheduleStatusList = res.items;
				// console.log('this.scheduleStatusList ', this.scheduleStatusList);

				if (this.scheduleStatusList && this.scheduleStatusList.length > 0) {
					this.getOffDayRange((res: any) => {
						this.offDayList = res;
					});
				}
			},
			(err: any) => {
				console.error("getDoctorSchedule err", err);

			}
		)
	}

	getOffDay(callback: (arg0: any) => void) {
		let dayList: any[] = [];
		this.scheduleStatusList.forEach((item) => {

			let dayArray = item.scheduleDay.split(', ');
			dayArray.forEach((e: any) => {
				dayList.push(e);

			});

		});
		let scheduleDayArray = dayList.filter((item, i, ar) => ar.indexOf(item) === i);
		let weedDaysArray = moment.localeData('en-us').weekdays();
		//let weedDaysArray = moment.localeData('en-us').weekdaysShort();

		let offDaysArray = weedDaysArray.filter(x => !scheduleDayArray.includes(x));

		offDaysArray.forEach(item => {
			this.offDaysList.push(weedDaysArray.indexOf(item));
		});

		callback(this.offDaysList);
		// console.log("weedDaysArray", weedDaysArray, "scheduleDayArray", scheduleDayArray, "offDaysArray", offDaysArray);
	}

	getOffDayRange(callback: any) {
		let dayList: any[] = [];

		this.scheduleStatusList.forEach((item) => {

			let dayArray = item.scheduleDay.split(', ');
			dayArray.forEach((e: any) => {
				dayList.push(e);

			});

		});
		let scheduleDayArray = dayList.filter((item, i, ar) => ar.indexOf(item) === i);
		//let weedDaysArray = moment.localeData('en-us').weekdays();
		let weedDaysArray = moment.localeData('en-us').weekdaysShort();

		let offDaysArray = weedDaysArray.filter(x => !scheduleDayArray.includes(x));

		offDaysArray.forEach(item => {
			this.offDaysList.push(weedDaysArray.indexOf(item));
		});

		callback(this.offDaysList);

		// console.log("weedDaysArray", weedDaysArray, "scheduleDayArray", scheduleDayArray, "offDaysArray", offDaysArray);
	}



	bookAppointment(doctorNo: string | null): void {
		if (doctorNo) {
			const appointmentUrl = `/user-panel/appointment-booking/${doctorNo}`;
			const initialState = {
				doctorNo: doctorNo,
				appointmentUrl: appointmentUrl
			};
			this.bsModalRef = this.modalService.show(BookingDoctorModalComponent, { class: 'modal-xl', initialState });
			this.bsModalRef.content.onClose.subscribe(
				(res: any) => {
					if (res) {
						// handle on close if needed
					}
				}
			)
		} else {
			console.error('Doctor number is not available.');
		}
	}


}
