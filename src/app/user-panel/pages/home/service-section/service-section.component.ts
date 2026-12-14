import { Component, OnInit } from '@angular/core';
import { CompanyInfoService } from '../../../services/companyInfo.service';

@Component({
	selector: 'app-service-section',
	templateUrl: './service-section.component.html',
	styleUrl: './service-section.component.css',
})
export class ServiceSectionComponent implements OnInit{
	services: any;

	loading = false;


	constructor(private companyInfoService: CompanyInfoService) {}

	ngOnInit(): void {
		this.loading = true;

		this.companyInfoService.getServiceList().subscribe({
		next: (res: any) => {
			this.services = res?.data?.rows ?? [];
		},
		error: (err) => {
			console.error('Failed to load services', err);
			this.services = [];
		},
		complete: () => {
			this.loading = false;
		}
		});
	}
}
