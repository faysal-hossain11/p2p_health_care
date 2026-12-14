import { Component, Input } from '@angular/core';
import { CompanyInfoService } from '../../services/companyInfo.service';

@Component({
  selector: 'app-hotline-cta',
  templateUrl: './hotline-cta.component.html',
  styleUrl: './hotline-cta.component.css',
})
export class HotlineCtaComponent {
  // Section Infos
  @Input() label?: string;
  @Input() title?: string;
  @Input() subtitle?: string;
  @Input() bgImg?: string;
  @Input() linkTitle?: string;
  @Input() link?: string;

  companyData: any;

  constructor(private companyInfo: CompanyInfoService) {}

  ngOnInit() {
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
