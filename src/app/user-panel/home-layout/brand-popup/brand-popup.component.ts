
import { Component, OnInit } from '@angular/core';
import { BsModalService, BsModalRef, ModalOptions } from 'ngx-bootstrap/modal';
import { Subject, combineLatest } from 'rxjs';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { CompanyInfoService } from '../../services/companyInfo.service';

@Component({
  selector: 'app-brand-popup',
  templateUrl: './brand-popup.component.html',
  styleUrls: ['./brand-popup.component.css']
})
export class BrandPopupComponent implements OnInit {
  closeBtnName: any;
  title: any;
  onClose: any = new Subject();
  popup: any;

  constructor(
    private modalService: BsModalService,
    private companyService: CompanyInfoService,
    private sanitizer: DomSanitizer,
    private router: Router,
    public bsModalRef?: BsModalRef,


  ) { }

  ngOnInit(): void {
    this.onClose = new Subject();
    this.getPopupList();
  }

  modelClose() {
    this.onClose.next(true);
    this.bsModalRef?.hide();
  }


  getPopupList() {
    this.companyService.getPopupList().subscribe((res) => {
      this.popup = res.data.rows;
    })
  }

  sanitizeURL(oldURL: string): SafeUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(oldURL);
  }

  public navigateToProfile(val: any) {
    this.router.navigate([`/doctor-profile/${val.id}`]);
  }


}
