import { Component, Input } from '@angular/core';
import { CompanyInfoService } from '../../services/companyInfo.service';

@Component({
	selector: 'app-testimonial-card',
	templateUrl: './testimonial-card.component.html',
	styleUrl: './testimonial-card.component.css'
})
export class TestimonialCardComponent {

	@Input() review :any;
	imageLoadError: boolean = false;

	constructor(
		private companyInfoService: CompanyInfoService
	) { }

	ngOnInit(): void {
	}


	getInitials(name: string): string {
		if (!name) return 'U'; // Fallback to 'U' for Unknown if name is completely empty
		
		// Trim spaces and extract the absolute first alphanumeric character
		const trimmedName = name.trim();
		return trimmedName ? trimmedName.charAt(0).toUpperCase() : 'U';
	}

	getShortMessage(message: string, length: number): string {
		if (message.length > length) {
			return message.slice(0, length) + '...';
		}
		return message;
	}

	arrayBuilder(num: number) {
		let arr = [];
		for (let i = 0; i < num; i++) {
			arr.push(0);
		}

		return arr;
	}



}
