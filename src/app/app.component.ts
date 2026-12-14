import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID, Renderer2 } from '@angular/core';
import { CompanyInfoService } from './user-panel/services/companyInfo.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: false,
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit, OnDestroy{
  isDarkMode = false;
  companyData:any;

  constructor(
    private renderer: Renderer2,
    @Inject(DOCUMENT) private document: Document,
    @Inject(PLATFORM_ID) private platformId: Object,
    private companyInfo: CompanyInfoService
  ) { 
    this.initializeTheme();
    
  }

  ngOnInit(){
    localStorage.removeItem('urls');

    
    const savedCompanyInfo = localStorage.getItem('companyInfo');
    if (savedCompanyInfo) {
      this.companyData = JSON.parse(savedCompanyInfo);
    }
    else{
      this.getCompanyInfoList();
    }
    
  }

  private initializeTheme() {
    if (isPlatformBrowser(this.platformId)) {
      const savedTheme = localStorage.getItem('theme');
      this.isDarkMode = savedTheme === 'dark';
      this.applyThemeClass();
    }
  }

  private applyThemeClass() {
    if (this.isDarkMode) {
      this.document.body.classList.add('dark-mode');
    } else {
      this.document.body.classList.remove('dark-mode');
    }
  }

  
  // get company infos from api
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


  ngOnDestroy(){
    localStorage.removeItem('companyInfo');
    
  }
}