import { Component, Inject, OnInit } from '@angular/core';
import { CompanyInfoService } from '../../services/companyInfo.service';

@Component({
  selector: 'app-quick-link-section',
  templateUrl: './quick-link-section.component.html',
  styleUrl: './quick-link-section.component.css'
})
export class QuickLinkSectionComponent implements OnInit {
  quickLinks:any;

  constructor(
    private companyInfoService: CompanyInfoService
  ){}

  ngOnInit(){
    this.getQuickLinks();
  }


  getQuickLinks(){
    this.companyInfoService.getQuickLinks().subscribe(data => {
      this.quickLinks = data;
    });
  }  
}
