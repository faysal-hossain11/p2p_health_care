import { Component } from '@angular/core';

interface CertificationItem {
  icon: string;
  label: string;
}

@Component({
  selector: 'app-certifications-and-accreditation',
  templateUrl: './certifications-and-accreditation.component.html',
  styleUrl: './certifications-and-accreditation.component.css'
})
export class CertificationsAndAccreditationComponent {

  public readonly certifications: CertificationItem[] = [
    { icon: 'bi-check2-circle', label: 'ISO 15189 Ready' },
    { icon: 'bi-check2-circle', label: 'NABL Preparation' },
    { icon: 'bi-check2-circle', label: 'WHO Guidelines' },
    { icon: 'bi-check2-circle', label: 'EQAS Enrolled' }
  ];

}
