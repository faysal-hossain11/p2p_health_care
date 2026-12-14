import { Component, OnInit } from '@angular/core';
import { CompanyInfoService } from '../../services/companyInfo.service';

@Component({
  selector: 'app-services',
  templateUrl: './services.component.html',
  styleUrl: './services.component.css'
})
export class ServicesComponent implements OnInit {
  services = [
    {
      title: 'Gastroenterology',
      desc: 'Endoscopy, colonoscopy, sigmoidoscopy and FibroScan of the liver are performed under specialist supervision to diagnose digestive system disorders.',
      icon: 'bi-activity',
      photo: 'assets/images/microscope-illustration.webp',
      items: [
        'Endoscopy',
        'Colonoscopy',
        'Sigmoidoscopy',
        'FibroScan',
        'Upper & Lower GI Endoscopy (Adult)',
        'Upper & Lower GI Endoscopy (Child)',
        'Laryngoscopy'
      ],
      slug: '/departments',
      isActive: true,
      order: 1
    },
    {
      title: 'Cardiology',
      desc: 'Modern cardiac diagnostics including ECG, ETT, Echo, Doppler, Holter, ABPM and coronary CT & MRI angiograms support heart disease diagnosis.',
      icon: 'bi-heart-pulse',
      photo: 'assets/images/headers/services-banner.webp',
      items: [
        'ECG',
        'Echocardiogram',
        'Exercise Tolerance Test',
        'Holter Monitoring',
        'Ambulatory Blood Pressure Monitoring'
      ],
      slug: '/departments',
      isActive: true,
      order: 2
    },
    {
      title: 'Respiratory',
      desc: 'Bronchoscopy, spirometry and FeNO testing are performed by a trained team to diagnose breathing and lung disorders.',
      icon: 'bi-activity',
      photo: 'assets/images/headers/services-hero.webp',
      items: [
        'Spirometry',
        'Bronchoscopy',
        'FeNO Testing',
        'Pulmonary Function Test'
      ],
      slug: '/departments',
      isActive: true,
      order: 3
    },
    {
      title: 'Neurology',
      desc: 'Brain, nerve and hearing function tests are performed under specialist supervision — EEG, NCV, EMG, audiometry, tympanometry and sleep studies.',
      icon: 'bi-brain',
      photo: 'assets/images/departments/department-image.jpg',
      items: [
        'EEG',
        'Nerve Conduction Velocity',
        'EMG',
        'Audiometry',
        'Tympanometry',
        'Sleep Study'
      ],
      slug: '/departments',
      isActive: true,
      order: 4
    }
  ];

  searchQuery = '';
  companyData: any;

  get filteredServices() {
    const query = this.searchQuery.trim().toLowerCase();
    const items = query
      ? this.services.filter(service =>
          service.title.toLowerCase().includes(query) ||
          service.desc.toLowerCase().includes(query) ||
          service.items.some(item => item.toLowerCase().includes(query))
        )
      : [...this.services];

    return items.sort((a, b) => a.order - b.order);
  }

  constructor(private companyInfoService: CompanyInfoService) {}

  ngOnInit(): void {
    this.getCompanyInfoFromLocalStorage();
  }

  handleSearchEvent(event: any) {
    if (event?.query) {
      // console.log('query', event.query);
    }
  }




  getCompanyInfoList() {
		this.companyInfoService.getCompanyInfoList({}).subscribe((res) => {
			this.companyData = res.data.rows[0] ? res.data.rows[0] : {};

			if (this.companyData && Object.keys(this.companyData).length > 0) {
				localStorage.setItem('companyInfo', JSON.stringify(this.companyData));
			}
		});
	}

	getCompanyInfoFromLocalStorage() {
		const savedCompanyInfo = localStorage.getItem('companyInfo');
		if (savedCompanyInfo) {
			this.companyData = JSON.parse(savedCompanyInfo);
		} else {
			this.getCompanyInfoList();
		}
	}
}
