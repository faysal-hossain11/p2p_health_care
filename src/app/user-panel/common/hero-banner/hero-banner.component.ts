import { Component, OnInit } from '@angular/core';
import { CompanyInfoService } from '../../services/companyInfo.service';

// import * as AOS from 'aos';

type HeroSlide = {
	title: string;
	desc: string;
	img: string;
};

@Component({
	selector: 'app-hero-banner',
	templateUrl: './hero-banner.component.html',
	styleUrl: './hero-banner.component.css'
})
export class HeroBannerComponent implements OnInit{
	slides: HeroSlide[] = [];

	slideConfig = {
		slidesToShow: 1,
		slidesToScroll: 1,
		autoplay: true,
		autoplaySpeed: 5000,
		speed: 1000,
		arrows: true,
		dots: true,
		fade: true,
		cssEase: 'cubic-bezier(0.4, 0, 0.2, 1)'
	};

	constructor(private companyInfoService: CompanyInfoService){}

	ngOnInit() {
		this.companyInfoService.getBannerList().subscribe({
			next: (res: any) => {
				// Expected: res.data.rows (from bannerList controller)
				const rows =
					res?.data?.rows ??
					res?.rows ??
					[];

				this.slides = rows
					.slice()
					.sort((a: any, b: any) => Number(a?.order ?? 0) - Number(b?.order ?? 0))
					.map((item: any) => ({
						title: item?.bannerTitle,
						desc: item?.shortDesc,
						img: String(item?.photo ?? ''),
						imageAltText: String(item?.imageAltText ?? ''),
					}));
			},
			error: (err) => {
				console.error('Failed to load hero banners', err);
			}
		});

		// AOS.init({
		// 	initClassName: 'aos-init',
		// 	animatedClassName: 'aos-animate',
		// 	once: false
		// })
	}
	
}
