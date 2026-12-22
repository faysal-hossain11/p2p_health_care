import { Component, OnInit } from '@angular/core';
import { CompanyInfoService } from '../../services/companyInfo.service';
import { LookupService } from '../../../admin-panel/_core/service/lookup.service';
import { HealthPackageItem, HealthPackageService } from '../../services/health-package.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {

  blogsList: any;
  blogs: any;
  whyChooseData: any;

  packages: HealthPackageItem[] = [];

  depts = [
    { "id": "dept-01", "name": "Outpatient (OPD)" },
    { "id": "dept-02", "name": "Inpatient (IPD)" },
    { "id": "dept-03", "name": "Diagnostic & Lab" },
    { "id": "dept-04", "name": "Emergency & Trauma" },
    { "id": "dept-05", "name": "Radiology & Imaging" },
    { "id": "dept-06", "name": "Intensive Care (ICU)" },
    { "id": "dept-07", "name": "Operation Theater (OT)" }
  ];

  specs = [
    { "id": "spec-01", "name": "Cardiology" },
    { "id": "spec-02", "name": "Orthopedics & Joint Care" },
    { "id": "spec-03", "name": "Neurology" },
    { "id": "spec-04", "name": "Gastroenterology" },
    { "id": "spec-05", "name": "General & Laparoscopic Surgery" },
    { "id": "spec-06", "name": "Gynecology & Obstetrics" },
    { "id": "spec-07", "name": "Pediatrics" },
    { "id": "spec-08", "name": "Dermatology" },
    { "id": "spec-09", "name": "Urology" },
    { "id": "spec-10", "name": "Nephrology" }
  ]



  constructor(
    private companyInfoService: CompanyInfoService,
    private lookupService: LookupService,
    private healthPackageService: HealthPackageService,
  ) { }

  ngOnInit(): void {
    this.getBlogList();
    this.filterLookupData();
    this.getPackages();
  }

  // the home page shows 4 packages from the Package Setup API (the same source as
  // the packages page), Executive Health Checkups first, then by serial number.
  private getPackages(): void {
    this.healthPackageService.getPackages().subscribe({
      next: (list: HealthPackageItem[]) => {
        const rank = (p: HealthPackageItem) => (p.category.key === 'executive' ? 0 : 1);
        this.packages = [...list]
          .filter((p) => !!p.packageNo)
          .sort((a, b) => rank(a) - rank(b) || a.serialNo - b.serialNo)
          .slice(0, 4);
      },
      error: (error) => {
        console.error('Failed to load health packages', error);
        this.packages = [];
      }
    });
  }

  handleSearchEvent(event: any) {
    // console.log("department:", event.department,);
    // console.log("speciality", event.speciality);
    // console.log("query", event.query);
  }

  getBlogList() {
    this.companyInfoService.getBlogsList().subscribe((res: any) => {
      this.blogsList = res.data.rows;
      this.blogs = this.blogsList.sort((a: any, b: any) => b.order - a.order).filter((item: any) => item.mediaType.toLowerCase() === 'photo');
    })
  }


  filterLookupData() {
		const reqObj = {
			nos: [109]
		}

		this.lookupService.findByTypeNos(reqObj).subscribe(
			res => {
				// Why Choose Us (109)
				this.whyChooseData = res.data.find((item: { lookupType: number; }) => item.lookupType === 109);

			}
		)
	}





}
