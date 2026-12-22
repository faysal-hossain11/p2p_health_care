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

  // the room/chamber number comes under different keys depending on the API.
  get roomNo(): string | number | null {
    const d = this.doctor || {};
    return d.roomNo ?? d.room ?? d.roomNumber ?? d.chamberNo ?? null;
  }


  slugify(name: string): string {
		return name
			.toLowerCase()
			.replace(/[^a-z0-9\s]/g, '') // remove special chars like . , ( )
			.trim()
			.replace(/\s+/g, '-');       // replace spaces with hyphen
	}
}

