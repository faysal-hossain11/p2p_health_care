import { Component } from '@angular/core';

interface CorporateProgram {
  title: string;
  description: string;
  icon: string;
  featured?: boolean;
}

@Component({
  selector: 'app-corporate',
  templateUrl: './corporate.component.html',
  styleUrl: './corporate.component.css'
})
export class CorporateComponent {
  corporatePrograms: CorporateProgram[] = [
    {
      title: 'Health Surveillance',
      description: 'The same checks repeated over the months, so shifts in staff health are noticed early.',
      icon: 'bi-activity',
      featured: true
    },
    {
      title: 'Annual Health Checkups',
      description: 'One full round of tests each year for the whole team, collected at your address.',
      icon: 'bi-calendar2-check'
    },
    {
      title: 'Pre-employment health checkups',
      description: 'A check for every new joiner before duties begin, so each person starts fit for the work.',
      icon: 'bi-person-add'
    },
    {
      title: 'Exit health checkups',
      description: 'A final check when someone leaves, so their health record is closed and handed over properly.',
      icon: 'bi-person-dash'
    }
  ];


  // Inside your component class
  supportFeatures = [
    {
      title: 'Staff health screening',
      description: 'All the checks you need together — for new hires and regular checkups.',
      icon: 'bi-people' // Using Bootstrap icons, adjust if using FontAwesome (e.g., 'fa-solid fa-users')
    },
    {
      title: 'Sampling at office or home',
      description: 'Our team comes to your address at an agreed time to collect samples.',
      icon: 'bi-house-door'
    },
    {
      title: 'Reports and advice',
      description: 'A report for every staff member, plus a summary and doctor’s advice for the organization.',
      icon: 'bi-file-earmark-medical'
    }
  ];

  howItWorksSteps = [
  { step: 1, title: 'Fill in the form' },
  { step: 2, title: 'Our team contacts you' },
  { step: 3, title: 'Collection and testing' },
  { step: 4, title: 'Reports and advice' }
];
}
