import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-testimonial-horizontal-card',
  templateUrl: './testimonial-horizontal-card.component.html',
  styleUrl: './testimonial-horizontal-card.component.css'
})
export class TestimonialHorizontalCardComponent {

  @Input() review :any;
  imageLoadError: boolean = false;
  
  constructor() { }
  
  ngOnInit(): void {}
  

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
