import { Component, Input } from '@angular/core';

export interface DoctorData {
  id: string;
  name: string;
  designation: string;
  specialty: string;
  experienceYears: number;
  visitFee: number;
  imageUrl: string;
}

@Component({
  selector: 'app-doctor-card-mini',
  templateUrl: './doctor-card-mini.component.html',
  styleUrl: './doctor-card-mini.component.css'
})
export class DoctorCardMiniComponent {
  @Input() doctor: any;


  slugify(name: string): string {
		return name
			.toLowerCase()
			.replace(/[^a-z0-9\s]/g, '') // remove special chars like . , ( )
			.trim()
			.replace(/\s+/g, '-');       // replace spaces with hyphen
	}
}

