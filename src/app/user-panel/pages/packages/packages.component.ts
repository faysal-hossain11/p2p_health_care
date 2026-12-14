import { Component } from '@angular/core';
import { CompanyInfoService } from '../../services/companyInfo.service';
import { HEALTH_PACKAGES, HealthPackage } from './health-packages.data';

@Component({
  selector: 'app-packages',
  templateUrl: './packages.component.html',
  styleUrl: './packages.component.css',
})
export class PackagesComponent {
  packages: HealthPackage[] = HEALTH_PACKAGES;
  companyData: any;
  lowestPackagePrice = 7500;

  constructor(private companyInfo: CompanyInfoService) {}

  ngOnInit(): void {
    this.getCompanyInfoFromLocalStorage();
  }




  getCompanyInfoList() {
    this.companyInfo.getCompanyInfoList({}).subscribe((res) => {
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
