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
}
