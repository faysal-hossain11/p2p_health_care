import { Component, Input, OnInit } from '@angular/core';
import { CompanyInfoService } from '../../../services/companyInfo.service';

export interface FAQ {
	id: number;
	order: number;
	isActive: boolean;
	question: string;
	answer: string;
}

@Component({
	selector: 'app-faq-section',
	templateUrl: './faq-section.component.html',
	styleUrl: './faq-section.component.css'
})
export class FaqSectionComponent implements OnInit {
	@Input() faqs: FAQ[] = [];

	constructor(
		private companyInfoService: CompanyInfoService
	) { }

	ngOnInit(): void {
		this.getFaqFromJson();
	}


	getFaqFromJson() {
		this.companyInfoService.getFaqFromJson().subscribe(res => {
			if (res) {
				this.faqs = res.data.slice(0, 7);
			}
		});
	}
}