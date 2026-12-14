import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { CompanyInfoService } from '../../services/companyInfo.service';
import { LookupService } from '../../../admin-panel/_core/service/lookup.service';
import { KeyPointsService } from '../../../admin-panel/_core/service/key-points.service';

interface ValueItem {
	icon: string;
	title: string;
	description: string;
}

@Component({
	selector: 'app-career',
	templateUrl: './career.component.html',
	styleUrl: './career.component.css'
})

export class CareerComponent implements OnInit {
	subtitleText: string = "Start your career at Bangladesh's leading diagnostic lab. We're looking for skilled and passionate professionals.";

	jobs: any[] = [];
	backupJobs: any[] = [];

	depts:any[] = [];
	selectedDept: number | undefined;

	emp_types:any[] = [];
	selected_emp_types: number | undefined;

	filteredJobs:any;
	displayJobs:any;

	careerData:any;

	lookupId:any;
	keyObjectGrid:any;

	activeApplicationType: 'job' | 'internship' = 'job';
	isSubmittingJobApplication = false;
	jobApplicationMessage = '';
	jobApplicationError = false;
	selectedResume: File | null = null;
	jobApplication = {
		fullName: '',
		email: '',
		phoneNumber: '',
		position: '',
		applicantMessage: ''
	};
	internshipApplication = {
		fullName: '',
		email: '',
		phoneNumber: '',
		areaOfInterest: '',
		institutionType: '',
		institutionName: '',
		department: '',
		currentYear: '',
		duration: '',
		preferredStartDate: '',
		applicantMessage: ''
	};
	internshipValidationMessage = '';
	internshipValidationError = false;
	isSubmittingInternshipApplication = false;
	selectedInternshipResume: File | null = null;
	jobListError = '';

	constructor(
		private companyInfoService: CompanyInfoService,
		private lookupService: LookupService,
		private keyPointsService: KeyPointsService,
	) { }

	ngOnInit(): void {
		this.getJobList();
		this.filterLookupData();
		
	}

	filterLookupData() {
		const reqObj = {
			nos: [60]
		}

		this.lookupService.findByTypeNos(reqObj).subscribe(
			res => {

				// Career (60)
				this.careerData = res.data.find((item: { lookupType: number; }) => item.lookupType === 60);
				this.getKeyGridById();
			}
		)
	}

	private getKeyGridById(): void {
		this.keyPointsService.getGridById({ id: this.careerData?.id }).subscribe({
		next: (res: any) => {
			this.keyObjectGrid = res?.data?.rows ? res?.data?.rows : [];
		},
		error: () => {
			this.keyPointsService = this.keyPointsService ?? {};
		}
		});
	}

	getJobList(){
		this.companyInfoService.getCareerList().subscribe({
			next: (resp) => {
				const rows = Array.isArray(resp?.data?.rows) ? resp.data.rows : [];
				this.jobs = [...rows];
				this.displayJobs = [...rows].sort((a: any, b: any) => a.order - b.order);
				this.backupJobs = this.displayJobs;
				this.jobApplication.position = this.displayJobs[0]?.careerTitle || '';
			},
			error: () => {
				this.jobListError = 'Unable to load current positions. Please try again later.';
			}
		});
	}


	// getJobList() {
	// 	this.companyInfoService.getJobList().subscribe(
	// 		(resp) => {
	// 			this.jobs = resp.jobs;
	// 			this.displayJobs = resp.jobs;

	// 			this.depts = resp.departments;
	// 			this.emp_types = resp.employment_types;
	// 		}
	// 	)
	// }

	deptChange() {
		if (this.selectedDept != 0) {
			this.backupJobs = this.jobs.filter((elem: any) => {
				return Number(elem.dept_id) === Number(this.selectedDept);
			})
			this.displayJobs = this.backupJobs;
		} else {
			this.displayJobs = this.jobs;
		}
	}

	empTypeChange() {
		if (this.selected_emp_types != 0) {
			this.displayJobs = this.backupJobs.filter((elem: any) => {
				return Number(elem.emp_type_id) === Number(this.selected_emp_types);
			})
		} else {
			this.displayJobs = this.backupJobs;
		}
	}


	setApplicationType(type: 'job' | 'internship'): void {
		this.activeApplicationType = type;
		this.jobApplicationMessage = '';
		this.internshipValidationMessage = '';
		this.internshipValidationError = false;
	}

	onResumeSelected(event: Event): void {
		const input = event.target as HTMLInputElement;
		this.selectedResume = input.files?.[0] || null;
	}

	submitJobApplication(form: NgForm, resumeInput: HTMLInputElement): void {
		if (form.invalid) {
			form.form.markAllAsTouched();
			this.jobApplicationError = true;
			this.jobApplicationMessage = 'Please complete all required fields correctly.';
			return;
		}

		this.isSubmittingJobApplication = true;
		this.jobApplicationMessage = '';
		this.jobApplicationError = false;

		const formData = new FormData();
		formData.append('fullName', this.jobApplication.fullName.trim());
		formData.append('email', this.jobApplication.email.trim());
		formData.append('phoneNumber', this.jobApplication.phoneNumber.trim());
		formData.append('position', this.jobApplication.position);
		formData.append('applicantMessage', this.jobApplication.applicantMessage.trim());
		if (this.selectedResume) {
			formData.append('resumeFile', this.selectedResume, this.selectedResume.name);
		}

		this.companyInfoService.createJobApplication(formData).subscribe({
			next: (response: any) => {
				this.isSubmittingJobApplication = false;
				if (response?.info?.success === false) {
					this.jobApplicationError = true;
					this.jobApplicationMessage = response.info.message || 'Failed to submit your application. Please try again.';
					return;
				}

				this.jobApplicationError = false;
				this.jobApplicationMessage = 'Application submitted successfully.';
				this.jobApplication = {
					fullName: '',
					email: '',
					phoneNumber: '',
					position: this.displayJobs?.[0]?.careerTitle || '',
					applicantMessage: ''
				};
				this.selectedResume = null;
				form.resetForm(this.jobApplication);
				resumeInput.value = '';
			},
			error: () => {
				this.isSubmittingJobApplication = false;
				this.jobApplicationError = true;
				this.jobApplicationMessage = 'Failed to submit your application. Please try again.';
			}
		});
	}

	onInternshipResumeSelected(event: Event): void {
		const input = event.target as HTMLInputElement;
		this.selectedInternshipResume = input.files?.[0] || null;
	}

	submitInternshipApplication(form: NgForm, resumeInput: HTMLInputElement): void {
		this.internshipValidationMessage = '';
		this.internshipValidationError = false;
		if (form.invalid) {
			form.form.markAllAsTouched();
			this.internshipValidationError = true;
			this.internshipValidationMessage = 'Please complete all required fields correctly.';
			return;
		}

		this.isSubmittingInternshipApplication = true;
		const formData = new FormData();
		formData.append('fullName', this.internshipApplication.fullName.trim());
		formData.append('email', this.internshipApplication.email.trim());
		formData.append('phoneNumber', this.internshipApplication.phoneNumber.trim());
		formData.append('areaOfInterest', this.internshipApplication.areaOfInterest);
		formData.append('instituteType', this.internshipApplication.institutionType);
		formData.append('instituteName', this.internshipApplication.institutionName.trim());
		formData.append('departmentSubject', this.internshipApplication.department.trim());
		formData.append('currentYearSemester', this.internshipApplication.currentYear.trim());
		formData.append('internshipDuration', this.internshipApplication.duration.trim());
		formData.append('preferredStartDate', this.internshipApplication.preferredStartDate || '');
		formData.append('applicantMessage', this.internshipApplication.applicantMessage.trim());
		if (this.selectedInternshipResume) {
			formData.append('resumeFile', this.selectedInternshipResume, this.selectedInternshipResume.name);
		}

		this.companyInfoService.createInternApplication(formData).subscribe({
			next: (response: any) => {
				this.isSubmittingInternshipApplication = false;
				if (response?.info?.success === false) {
					this.internshipValidationError = true;
					this.internshipValidationMessage =
						response.info.message || 'Failed to submit your internship application. Please try again.';
					return;
				}

				this.internshipValidationMessage = 'Internship application submitted successfully.';
				this.internshipApplication = {
					fullName: '',
					email: '',
					phoneNumber: '',
					areaOfInterest: '',
					institutionType: '',
					institutionName: '',
					department: '',
					currentYear: '',
					duration: '',
					preferredStartDate: '',
					applicantMessage: ''
				};
				this.selectedInternshipResume = null;
				form.resetForm(this.internshipApplication);
				resumeInput.value = '';
			},
			error: (error: any) => {
				this.isSubmittingInternshipApplication = false;
				this.internshipValidationError = true;
				this.internshipValidationMessage = error?.error?.info?.message
					|| 'Failed to submit your internship application. Please try again.';
			}
		});
	}
}
