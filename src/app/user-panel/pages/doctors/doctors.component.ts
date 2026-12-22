import { Component, OnDestroy, OnInit } from '@angular/core';
import { SpecialistListService } from '../../services/specialist-list.service';
import { NavigationService } from '../../services/navigation.service';
import { CompanyInfoService } from '../../services/companyInfo.service';
import moment from 'moment';
import { Router } from '@angular/router';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { BookingDoctorModalComponent } from './booking-doctor-modal/booking-doctor-modal.component';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';

@Component({
	selector: 'app-doctors',
	templateUrl: './doctors.component.html',
	styleUrl: './doctors.component.css'
})
export class DoctorsComponent implements OnInit, OnDestroy {

	// the grid API ignores the "search" query key, so the text search is applied
	// on the full specialization-filtered result set.
	private readonly fetchSize = 200;
	private readonly searchInput$ = new Subject<string>();
	private readonly destroy$ = new Subject<void>();


	docObj: any;
	docList: any[] = [];
	doctors: any[] = [];
	allDoctors: any[] = [];
	isLoading: boolean = false;
	pagination: any = {
		currentPage: 1,
		itemsPerPage: 12,
		visiblePages: 3
	};

	doctorNo: number = 46;

	starNo: number = 0;
	length = this.pagination.itemsPerPage;
	totalPages: any;

	searchVal: string = '';

	depts: any[] = [];
	emp_types: any[] = [];
	filteredJobs: any;
	urls: any;
	departments: any;
	// '' is the "All Specialties" option: the doctors API ignores an empty specializationNo.
	private readonly allSpecialtiesOption = { id: '', specializationName: 'All Specialties' };
	specializations: any[] = [this.allSpecialtiesOption];
	days: any;

	selectedSpecialization: any = '';
	selectedDepartment: any;
	selectedDay: any;

	filteringActive: boolean = false;

	bsModalRef: BsModalRef | undefined;




	doctorId: any;
	doctorObject: any;

	doctime = [
		{ doctNo: 1, shift: 1, day: 'sat', stime: '8:30AM', etime: '1:30PM' },
		{ doctNo: 1, shift: 1, day: 'sun', stime: '8:30AM', etime: '1:30PM' },
		{ doctNo: 1, shift: 1, day: 'mon', stime: '8:30AM', etime: '1:30PM' },
		{ doctNo: 1, shift: 1, day: 'tue', stime: '8:30AM', etime: '1:30PM' },
		{ doctNo: 1, shift: 1, day: 'wed', stime: '8:30AM', etime: '1:30PM' },

		{ doctNo: 1, shift: 2, day: 'sat', stime: '4:30PM', etime: '6:30PM' },
		{ doctNo: 1, shift: 2, day: 'mon', stime: '4:30PM', etime: '6:30PM' },
		{ doctNo: 1, shift: 2, day: 'wed', stime: '4:30PM', etime: '6:30PM' },
	];
	doctorScheduleGroupObj: any;

	constructor(
		private specialistListService: SpecialistListService,
		private navigationService: NavigationService,
		private companyService: CompanyInfoService,
		private router: Router,
		private modalService: BsModalService,
	) { }

	ngOnInit(): void {
		this.searchInput$
			.pipe(
				debounceTime(400),
				distinctUntilChanged(),
				takeUntil(this.destroy$)
			)
			.subscribe(() => this.searchDoctors());

		this.initPage();
	}

	ngOnDestroy(): void {
		this.destroy$.next();
		this.destroy$.complete();
	}

	get hasActiveFilter(): boolean {
		return !!(this.searchVal || '').trim() || !!this.selectedSpecialization;
	}

	// the doctors/specialization/department APIs are all resolved from urls.json,
	// so nothing can be requested before that config is available.
	private initPage(): void {
		const storedUrls = this.readStoredUrls();

		if (storedUrls) {
			this.urls = storedUrls;
			this.loadPageData();
			return;
		}

		this.navigationService.getUrlFromJson().subscribe({
			next: (resp) => {
				if (resp?.success && resp?.urls) {
					this.urls = resp.urls;
					localStorage.setItem('urls', JSON.stringify(resp.urls));
					this.loadPageData();
				} else {
					this.onLoadError('urls.json does not contain any usable API url');
				}
			},
			error: (error) => this.onLoadError(error)
		});
	}

	private loadPageData(): void {
		this.getDoctorsList();
		this.getDepartmentList();
		this.getSpecializationList();
		this.getDaysList();
	}

	private onLoadError(error: any): void {
		console.error('Doctors page could not be initialised', error);
		this.allDoctors = [];
		this.applyFilters();
	}

	private readStoredUrls(): any {
		const storedData = localStorage.getItem('urls');

		if (!storedData) {
			return null;
		}

		try {
			const parsed = JSON.parse(storedData);
			return Array.isArray(parsed) && parsed.length ? parsed : null;
		} catch (error) {
			return null;
		}
	}

	getUrls() {
		this.navigationService.getUrlFromJson().subscribe({
			next: (resp) => {
				if (resp.success && resp.urls) {
					this.urls = resp.urls;
					localStorage.setItem('urls', JSON.stringify(resp.urls));
				}
			}
		})
	}


	getDepartmentList() {
		this.companyService.getOnlineDepartmentList().subscribe({
			next: (res: any) => {
				if (res?.success && res?.items) {
					this.departments = res.items;
				} else {
					// console.log('Failed to load departments', res?.message);
				}
			},
			error: (error) => {
				console.error('Error fetching department List', error);
			}
		})
	}

	getSpecializationList() {
		this.companyService.getSpecializationList(this.urls).subscribe({
			next: (res: any) => {
				if (res?.success && res?.items) {
					this.specializations = [this.allSpecialtiesOption, ...res.items];
				} else {
					// console.log('Failed to load specializations', res?.message);
				}
			},
			error: (error) => {
				console.error('Error fetching specializations', error);
			}
		})
	}

	getDaysList() {
		this.companyService.getWeekDays().subscribe(
			(res: any) => {
				this.days = res;
				// console.log('Days', this.days);
			}
		)
	}

	// fetches every doctor matching the selected specialization/department and
	// keeps them in allDoctors, the text search and the pagination run on that set.
	getDoctorsList() {
		if (!this.urls) {
			this.allDoctors = [];
			this.applyFilters();
			return;
		}

		this.isLoading = true;

		this.specialistListService
			.getDoctorListByFilter(
				this.fetchSize,
				this.urls,
				this.selectedSpecialization,
				this.selectedDepartment
			)
			.subscribe({
				next: (res: any) => {
					this.allDoctors = (res?.items || []).map((doctor: any) => this.mapDoctor(doctor));
					this.isLoading = false;
					this.applyFilters();
				},
				error: (error) => {
					console.error('Error fetching doctors list', error);
					this.allDoctors = [];
					this.isLoading = false;
					this.applyFilters();
				}
			});
	}

	private mapDoctor(doctor: any): any {
		const photo = doctor.photo;

		return {
			...doctor,
			id: doctor.id ?? doctor.doctorNo,
			thumbnail: doctor.thumbnail
				|| (photo
					? (photo.startsWith('data:') ? photo : `data:image/jpeg;base64,${photo}`)
					: 'assets/images/img-placeholder.png'),
			doctorPosition: doctor.doctorPosition || doctor.specializationName || 'Medical Specialist',
			specilistOn: doctor.specilistOn || doctor.specializationName,
			experienceYears: doctor.experienceYears ?? doctor.experience ?? 0,
			visitFee: doctor.visitFee ?? doctor.fee ?? doctor.opdConsultationFee ?? 0
		};
	}

	// applies the text search on allDoctors and slices out the current page.
	private applyFilters(): void {
		const term = (this.searchVal || '').trim().toLowerCase();
		const matched = term
			? this.allDoctors.filter((doctor: any) => this.matchesSearchTerm(doctor, term))
			: this.allDoctors;

		this.pagination.totalItems = matched.length;
		this.totalPages = Math.ceil(matched.length / this.pagination.itemsPerPage) || 0;

		if (this.pagination.currentPage > this.totalPages) {
			this.pagination.currentPage = this.totalPages || 1;
		}

		this.starNo = (this.pagination.currentPage - 1) * this.pagination.itemsPerPage;
		this.length = this.pagination.itemsPerPage;

		this.docList = matched.slice(this.starNo, this.starNo + this.pagination.itemsPerPage);
		this.doctors = this.docList;

		if (this.docList.length > 0) {
			this.getDoctorSchedule();
		}
	}

	private matchesSearchTerm(doctor: any, term: string): boolean {
		return [
			doctor.doctorName,
			doctor.specializationName,
			doctor.specilistOn,
			doctor.doctorPosition,
			doctor.docDegree,
			doctor.buName
		].some((field: any) => (field || '').toString().toLowerCase().includes(term));
	}


	//Function to fetch doctor Schedules based on doctorNos
	getDoctorSchedule() {
		this.docList.forEach((doc: any) => {
			// schedules are cached on the doctor object, they are re-fetched only once.
			if (Array.isArray(doc.scheduleData)) {
				return;
			}

			this.specialistListService
				.getDoctorSchedules(doc.doctorNo.toString(), this.urls)
				.subscribe(
					(schedules) => {
						doc.scheduleData = Array.isArray(schedules.items)
							? schedules.items
							: [];
					},
					(error) => {
						doc.scheduleData = [];
						console.error('Error fetching schedule:', error);
					}
				);

		});
	}

	textTruncate(text: string, length: number) {
		if (text?.length > length) {
			return text.substring(0, length) + "...";
		}
		else {
			return text;
		}
	}

	docDegTruncate(text: string, length: number) {
		if (text?.length > length) {
			return text.substring(0, length) + "...";
		}
		else {
			return text;
		}
	}

	getPageArray(): (number | string)[] {
		const totalPages = Number(this.totalPages) || 0;
		const currentPage = this.pagination.currentPage;
		const pageArray: (number | string)[] = [];

		if (totalPages < 2) {
			return totalPages === 1 ? [1] : [];
		}

		// Show the first page
		if (currentPage !== 1) {
			pageArray.push(1);
		}

		// Add ellipses if there are more pages before the current page
		if (currentPage - this.pagination.visiblePages > 2) {
			pageArray.push('.....');
		}

		// Show pages before the current page
		for (let i = Math.max(currentPage - this.pagination.visiblePages, 2); i < currentPage; i++) {
			pageArray.push(i);
		}

		// Show the current page
		pageArray.push(currentPage);

		// Show pages after the current page
		for (let i = currentPage + 1; i <= Math.min(currentPage + this.pagination.visiblePages, totalPages - 1); i++) {
			pageArray.push(i);
		}

		// Add ellipses if there are more pages after the current page
		if (currentPage + this.pagination.visiblePages < totalPages - 1) {
			pageArray.push('.....');
		}

		// Show the last page
		if (currentPage !== totalPages) {
			pageArray.push(totalPages);
		}

		return pageArray;
	}

	getPageEnd(): number {
		return Math.min(
			this.starNo + this.pagination.itemsPerPage,
			this.pagination.totalItems || 0
		);
	}

	goToPage(page: number | string): void {
		const requestedPage = Number(page);

		if (Number.isInteger(requestedPage) && requestedPage >= 1 && requestedPage <= this.totalPages) {
			this.fetchDataForPage(requestedPage);
		}
	}

	pagePrev(): void {
		if (this.pagination.currentPage > 1) {
			this.pagination.currentPage--;
			this.fetchDataForPage(this.pagination.currentPage);
		}
	}

	pageNext(): void {
		if (this.pagination.currentPage < this.totalPages) {
			this.fetchDataForPage(this.pagination.currentPage + 1);
		}
	}

	// the whole matching set is already loaded, paging is done on the client.
	fetchDataForPage(page: number): void {
		const currentPage = Number(page);

		if (!Number.isInteger(currentPage) || currentPage < 1) {
			return;
		}

		this.pagination.currentPage = Math.min(currentPage, this.totalPages || 1);

		this.applyFilters();
	}

	onSearchInputChange(term: string): void {
		this.searchInput$.next(term);
	}

	searchDoctors() {
		this.searchVal = (this.searchVal || '').trim();
		this.starNo = 0;
		this.pagination.currentPage = 1;
		this.applyFilters();
	}

	onSpecializationChange(): void {
		this.starNo = 0;
		this.pagination.currentPage = 1;
		this.getDoctorsList();
	}

	clearFilters(): void {
		this.searchVal = '';
		this.selectedSpecialization = '';
		this.starNo = 0;
		this.pagination.currentPage = 1;
		this.getDoctorsList();
	}



	getScheduleByDocNo(docNo: number): any {
		this.doctorNo = docNo;
		// this.findScheduleList();
		return 'Return text';
	}


	onDepartmentChange() {
		this.starNo = 0;
		this.pagination.currentPage = 1;

		this.getDoctorsList();
	}


	unsorted() { return 0 }

	this$: any;

	groupAndSort($this: any, array: any, groupField: any, sortField: any) {
		let groups: any = {};
		for (var i = 0; i < array.length; i++) {
			var row = array[i];
			let groupValue = row[groupField];
			groups[groupValue] = groups[groupValue] || [];
			groups[groupValue].push(row);
		}

		for (const groupValue in groups) {
			groups[groupValue] = groups[groupValue].sort(function (a: any, b: any) {

				let day1 = a.scheduleDay.toLowerCase();
				let day2 = b.scheduleDay.toLowerCase();
				//return sorter[day1] - sorter[day2];
				return $this.comparableWeekdays(day1, day2)
			});
		}

		for (const groupValue in groups) {
			var groupVal = groupValue;
			var groupList = groups[groupVal];
			var groupDays = groupList.reduce(this.collectDayOfSameTimeSchedule, {})

			var groupOfweekdays = Object.entries(groupDays).map(([key, value]) => {
				return {
					label: $this.getTimeScheduleLabel(value),
					value: key,
				}
			});
			groups[groupValue] = groupOfweekdays;
		}

		// console.log('groups', groups);
		return groups;
	}

	comparableWeekdays(a: any, b: any): any {
		const lookup: any = {
			"mon": 4,
			"tue": 5,
			"wed": 6,
			"thu": 7,
			"fri": 1,
			"sat": 2,
			"sun": 3
		};
		return lookup[a.toLowerCase()] - lookup[b.toLowerCase()];
	}

	dateConvertToDay(e: string) {
		return moment(e).format('ddd');
	}

	//================= helpers =============================.
	normalizeNameOfWeekday(value: any) {
		return value
			.toLowerCase()
			.replace(/^(\p{L})(.*)$/u, (_: any, first: any, last: any) =>
				[first.toUpperCase(), last].join('')
			);
	}

	getTimeScheduleLabel(days: any) {
		const lookup: any = {
			monday_tuesday: 'Monday & Tuesday',
			monday_tuesday_wednesday: 'Monday - Wednesday',
			monday_tuesday_wednesday_thursday: 'Monday - Thursday',
			monday_tuesday_wednesday_thursday_friday: 'All working days',
			monday_tuesday_wednesday_thursday_friday_saturday: 'Monday - Saturday',
			monday_tuesday_wednesday_thursday_friday_saturday_sunday: 'Every day of the week',
			tuesday_wednesday: 'Tuesday & Wednesday',
			tuesday_wednesday_thursday: 'Tuesday - Thursday',
			tuesday_wednesday_thursday_friday: 'Tuesday - Friday',
			tuesday_wednesday_thursday_friday_saturday: 'Tuesday - Saturday',
			tuesday_wednesday_thursday_friday_saturday_sunday: 'Tuesday - Sunday',
			wednesday_thursday: 'Wednesday & Thursday',
			wednesday_thursday_friday: 'Wednesday - Friday',
			wednesday_thursday_friday_saturday: 'Wednesday - Saturday',
			wednesday_thursday_friday_saturday_sunday: 'Wednesday - Sunday',
			thursday_friday: 'Thursday & Friday',
			thursday_friday_saturday: 'Thursday - Saturday',
			thursday_friday_saturday_sunday: 'Thursday - Sunday',
			friday_saturday: 'Friday & Saturday',
			friday_saturday_sunday: 'Friday - Sunday',
			saturday_sunday: 'All weekend',

			fri_sat_sun_mon_tue_wed_thu: 'Fri - Thu',
			sat_sun_mon_tue_wed_thu: 'Sat - Thu',
			fri_sat_sun_mon: 'Fri - Mon',
			sat_sun_mon: 'Sat - Mon',
			tue_wed_thu: 'Tue - Thu',
		};
		const scheduleFingerprint: any = [
			// set of unique day-names.
			...new Set(days)
		]
			.sort(this.comparableWeekdays)
			.join('_').toLowerCase();

		return lookup[scheduleFingerprint] ?? days.map(this.normalizeNameOfWeekday).join(', ');
	}

	// reducer.
	collectDayOfSameTimeSchedule(index: any, { scheduleDay, startTime, endTime }: any) {
		const scheduleKey: any = `${startTime} - ${endTime}`;
		(index[scheduleKey] ??= []).push(scheduleDay);
		return index;
	}

	createTimeScheduleFromEntry(this$: any, [scheduleKey, listOfSameTimeScheduleDays]: any) {
		return {
			label: this$.getTimeScheduleLabel(listOfSameTimeScheduleDays),
			value: scheduleKey,
		}
	}


	filterDoctorByDay() {
		// console.log('Selected Day:', this.selectedDay);
		// Ensure docObj is defined before proceeding
		if (this.docObj && this.docObj.data) {
			if (this.selectedDay) {
				this.docList = this.docObj.data.filter((doctor: any) => {
					// console.log('Doctor:', doctor);
					// Check if scheduleData exists and is an array
					if (doctor.scheduleData && Array.isArray(doctor.scheduleData)) {
						// Check if the selected day exists in the doctor's scheduleData
						return doctor.scheduleData.some((schedule: any) => {
							// console.log('Schedule:', schedule);
							// Split the comma-separated list of days
							const days = schedule.scheduleDay.split(',').map((day: string) => day.trim());
							// Check if the selected day is in the list of days
							const isAvailable = days.includes(this.selectedDay);
							// console.log('Is Available:', isAvailable);
							return isAvailable;
						});

					} else {
						return false; // If scheduleData is missing or not an array, exclude the doctor
					}

				});
				this.filteringActive = true;
			} else {
				// If no day is selected, show all doctors
				this.docList = this.docObj.data;
				this.filteringActive = false;
			}
		} else {
			// Handle case where docObj is not defined
			console.error('Error: docObj is not defined.');
			// You can choose to handle this case in any appropriate way, such as showing an error message or resetting the doctor list
			this.docList = [];
		}
	}


	gotoDocDetails(event: MouseEvent, doctorSlug: any, doctorNo: any) {
		event.preventDefault();
		this.router.navigateByUrl(
			`/doctors/${doctorSlug}-${doctorNo}`
		);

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

	createUrlForDocDetails(doctorSlug: any, doctorNo: any) {
		return window.location.href ? `${window.location.href}/${doctorSlug}-${doctorNo}` : `/doctors/${doctorSlug}-${doctorNo}`;
	}


	slugify(name: string): string {
		return name
			.toLowerCase()
			.replace(/[^a-z0-9\s]/g, '') // remove special chars like . , ( )
			.trim()
			.replace(/\s+/g, '-');       // replace spaces with hyphen
	}




}
