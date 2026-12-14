import { Component, Input } from '@angular/core';
import { CompanyInfoService } from '../../services/companyInfo.service';

export interface HealthPackage {
	isActive: boolean;
	order: number;
	departmentName:string;
	packageName: string;
	packagePrice: string | number;
	subtitle: string;
	isPopular: boolean;
	packageItems: string[];
	bookLink: string;
	img?: string;
}

@Component({
	selector: 'app-package-section',
	templateUrl: './package-section.component.html',
	styleUrl: './package-section.component.css'
})
export class PackageSectionComponent {

	@Input() bgImg?: string;

	// Package Datas
	@Input() packages?: HealthPackage[] = [];


	constructor(private companyInfo: CompanyInfoService) {}

	ngOnInit(): void {
		// Only call HTTP if 'packages' was NOT provided by the parent
		if (!this.packages || this.packages.length === 0) {
			this.getPackagesFromApi();
		}
	}


	// private getPackagesFromApi(): void {
	// 	this.companyInfo.getPackagesFromJson().subscribe(res => {
	// 		const mappedPackages = res.data.department.map((dept: any) => {
	// 			return {
	// 				departmentName: dept.department_name,
	// 				packageOrder: dept.order,
	// 				isActive: dept.isActive,
	// 				packageName: dept.package_name,
	// 				isPopular: dept.isPopular,
	// 				packagePrice: dept.items.reduce((sum: any, item: any) => sum + item.item_price, 0),
	// 				subtitle: 'Complete Department Profile',
	// 				packageItems: dept.items.map((item: any) => item.item_name),
	// 				bookLink: `/packages`,
	// 				img: 'assets/images/tests.png'
	// 			};
	// 		});


	// 		this.packages = mappedPackages
	// 			.filter((pkg: any) => pkg.isActive) 
	// 			.sort((a: any, b: any) => a.packageOrder - b.packageOrder)
	// 			.slice(0, 4);

	// 			console.log(this.packages)

	// 	});
	// }



	private getPackagesFromApi(): void {
		this.companyInfo.getPackagesFromApi().subscribe({
		next: (res: any) => {
			const rows: any[] = res?.data?.rows ? res.data.rows.filter((pkg: any) => pkg.isActive)
					.sort((a: any, b: any) => a.order - b.order)
					.slice(0, 4) : [];

			this.packages = rows;
		},
		error: () => {
			this.packages = [];
		},
		});
	}
}
