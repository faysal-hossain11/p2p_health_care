import { Component } from '@angular/core';
import { NavigationService } from '../../../services/navigation.service';
import { SpecialistListService } from '../../../services/specialist-list.service';

@Component({
	selector: 'app-doctor-section',
	templateUrl: './doctor-section.component.html',
	styleUrl: './doctor-section.component.css'
})
export class DoctorSectionComponent {
	doctors: any[] = [];
	isLoading = false;
	errorMessage = '';
	private urls: any;

	slideConfig = {
		slidesToShow: 4,
		slidesToScroll: 1,
		arrows: true,
		dots: false,
		infinite: false,
		responsive: [
			{ breakpoint: 1200, settings: { slidesToShow: 3 } },
			{ breakpoint: 992, settings: { slidesToShow: 2 } },
			{ breakpoint: 576, settings: { slidesToShow: 1 } }
		]
	};

	constructor(
		private navigationService: NavigationService,
		private specialistListService: SpecialistListService
	) { }

	ngOnInit(): void {
		this.initializeDoctorList();
	}

	retryDoctorList(): void {
		this.errorMessage = '';
		if (this.urls) {
			this.getDoctorList();
			return;
		}
		this.initializeDoctorList();
	}

	private initializeDoctorList(): void {
		const storedUrls = localStorage.getItem('urls');
		if (storedUrls) {
			try {
				const parsedUrls = JSON.parse(storedUrls);
				if (Array.isArray(parsedUrls) && parsedUrls.length) {
					this.urls = parsedUrls;
					this.getDoctorList();
					return;
				}
			} catch {
				localStorage.removeItem('urls');
			}
		}

		this.isLoading = true;
		this.navigationService.getUrlFromJson().subscribe({
			next: (response: any) => {
				if (!response?.success || !Array.isArray(response?.urls)) {
					this.handleLoadError();
					return;
				}
				this.urls = response.urls;
				localStorage.setItem('urls', JSON.stringify(response.urls));
				this.getDoctorList();
			},
			error: () => this.handleLoadError()
		});
	}

	private getDoctorList(): void {
		this.isLoading = true;
		this.errorMessage = '';
		this.specialistListService.getDoctorListByFilter(15, this.urls).subscribe({
			next: (response: any) => {
				this.doctors = (Array.isArray(response?.items) ? response.items : [])
					.slice(0, 15)
					.map((doctor: any) => this.mapDoctor(doctor));
				this.isLoading = false;
			},
			error: () => this.handleLoadError()
		});
	}

	private mapDoctor(doctor: any): any {
		const photo = doctor.photo;
		return {
			...doctor,
			id: doctor.id ?? doctor.doctorNo,
			thumbnail: doctor.thumbnail || (photo
				? (photo.startsWith('data:') ? photo : `data:image/jpeg;base64,${photo}`)
				: 'assets/images/img-placeholder.png'),
			doctorPosition: doctor.doctorPosition || doctor.specializationName || 'Medical Specialist',
			specilistOn: doctor.specilistOn || doctor.specializationName,
			experienceYears: doctor.experienceYears ?? doctor.experience ?? 0,
			visitFee: doctor.visitFee ?? doctor.fee ?? doctor.opdConsultationFee ?? 0
		};
	}

	private handleLoadError(): void {
		this.doctors = [];
		this.isLoading = false;
		this.errorMessage = 'Doctors could not be loaded. Please try again.';
	}
}
