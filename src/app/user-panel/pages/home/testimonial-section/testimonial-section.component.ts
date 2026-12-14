import { Component } from '@angular/core';
import { CompanyInfoService } from '../../../services/companyInfo.service';

@Component({
	selector: 'app-testimonial-section',
	templateUrl: './testimonial-section.component.html',
	styleUrl: './testimonial-section.component.css'
})
export class TestimonialSectionComponent {
	reviews: any;
	testimonialList: any;

	slideConfig = {
		"slidesToShow": 1,
		"slidesToScroll": 1,
		"autoplay": true,
		"autoplaySpeed": 3000,
		"arrows": true,
		"infinite": true,
		"pauseOnHover": true,
		"centerMode": false,
		"dots": false,
		"nextArrow": "<div class='slick-btn next-slide'><i class='fa-solid fa-arrow-right'></i></div>",
		"prevArrow": "<div class='slick-btn prev-slide'><i class='fa-solid fa-arrow-left'></i></div>",

		responsive: [
			{
				breakpoint: 1000,
				settings: {
					"variableWidth": false,
					"slidesToShow": 3,
					"slidesToScroll": 1,
				}
			},
			{
				breakpoint: 768,
				settings: {
					"variableWidth": false,
					"slidesToShow": 2,
					"slidesToScroll": 1,
				}
			},

			{
				breakpoint: 575,
				settings: {
					"variableWidth": false,
					"slidesToShow": 1,
					"slidesToScroll": 1,
				}
			},
		]
	};

	constructor(
		private companyInfoService: CompanyInfoService
	) { }

	ngOnInit(): void {
		this.getReviewList();
		this.getTestimonialList();
	}

	getTestimonialList() {
		this.companyInfoService.getTestimonialList().subscribe((res: any) => {
			if (res) {
				const testimonialData = res?.data?.rows;
				this.testimonialList = testimonialData.sort((a: any, b: any) => a.order - b.order);
			}
		})
	}


	getReviewList() {
		this.companyInfoService.getReviewList().subscribe({
			next: (resp) => {
				this.reviews = resp ?? [];
			},
			error: (error) => {
				console.error("Failed to load reviews:", error);
			}
		});
	}
}
