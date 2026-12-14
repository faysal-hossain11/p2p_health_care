import { Component, OnInit } from '@angular/core';
import { CompanyInfoService } from '../../services/companyInfo.service';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css'
})
export class FooterComponent implements OnInit{
  currentYear = new Date().getFullYear();

  quickLinks = [
    { name: 'About Us', link: '/about' },
    { name: 'FAQ', link: '/faq' },
    { name: 'Departments', link: '/departments' },
    { name: 'Career', link: '/career' },
    { name: 'Privacy Policy', link: '/privacy' },
    { name: 'Patient Portal', link: '/portal' }
  ];

  patientLinks = [
    { name: 'Our Services', link: '/services' },
    { name: 'Our Departments', link: '/departments' },
    { name: 'Find Doctors', link: '/doctors' },
    { name: 'Download Your Report', link: '/reports' }
  ];

  companyData:any;

  constructor(
    private companyInfo: CompanyInfoService
  ){}

  ngOnInit(){
    this.getCompanyInfoFromLocalStorage();
  }

  getCompanyInfoList(){
    this.companyInfo.getCompanyInfoList({}).subscribe(
      (res) => {
        this.companyData = res.data.rows[0] ? res.data.rows[0] : {};
        
        if (this.companyData && Object.keys(this.companyData).length > 0) {
          localStorage.setItem('companyInfo', JSON.stringify(this.companyData));
        }
      }
    )
  }

  getCompanyInfoFromLocalStorage(){
    const savedCompanyInfo = localStorage.getItem('companyInfo');
    if (savedCompanyInfo) {
      this.companyData = JSON.parse(savedCompanyInfo);
    }
    else{
      this.getCompanyInfoList();
    }
  }
}
