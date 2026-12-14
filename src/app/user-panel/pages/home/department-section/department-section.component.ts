import { Component } from '@angular/core';
import { CompanyInfoService } from '../../../services/companyInfo.service';

@Component({
	selector: 'app-department-section',
	templateUrl: './department-section.component.html',
	styleUrl: './department-section.component.css'
})
export class DepartmentSectionComponent {
	depts: any;

	constructor(
		private companyInfoService: CompanyInfoService,
	) { }


	ngOnInit(): void {
		this.getDepartmentList();
	}


	getDepartmentList() {
		this.companyInfoService.getDepartmentListFromJson().subscribe(
			(resp) => {
				this.depts = resp.slice(0, 5);

				// console.log('this.depts', this.depts)
			}
		)
	}
}
