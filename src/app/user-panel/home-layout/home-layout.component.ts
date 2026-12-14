import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, Renderer2} from '@angular/core';
import { BsModalRef, BsModalService, ModalOptions } from 'ngx-bootstrap/modal';
import { environment } from '../../../environments/environment';
import { CompanyInfoService } from '../services/companyInfo.service';
import { BrandPopupComponent } from './brand-popup/brand-popup.component';

@Component({
  selector: 'app-home-layout',
  templateUrl: './home-layout.component.html',
  styleUrls: ['./home-layout.component.css']
})
export class HomeLayoutComponent implements OnInit, AfterViewInit, OnDestroy {
  bsModalRef?: BsModalRef;
  urls:any;
  assetBaseUrl:string = environment.assetBaseUrl;
  popupList: any;

  constructor(
    private modalService: BsModalService,
    // private _renderer: Renderer2,
    private elRef: ElementRef,
    private companyService: CompanyInfoService
  ) { }

  ngOnInit(): void {}

  ngAfterViewInit(){
    // this.getPopupList();
  }


  getPopupList() {
    this.companyService.getPopupList().subscribe((res: any) => {
      this.popupList = res?.data?.rows;

      if (!sessionStorage.getItem("isPopupVisited") && this.popupList?.length > 0) {
        // this.openBrandPopUp();
      }
    })
  }



  openBrandPopUp() {
    // modal configurations
    const initialState: ModalOptions = {
      backdrop: true,
      keyboard: false,
      animated: true,
      class: 'modal-lg modal-dialog-centered',
      ignoreBackdropClick: true,
      initialState: {
        title: 'Brand Popup',
      }
    };

    // showing modal
    this.bsModalRef = this.modalService.show(BrandPopupComponent, initialState);

    // on modal open adding some class to html
    // const html = this.elRef.nativeElement.ownerDocument.documentElement;
    // this._renderer.addClass(html, 'overflow-none');


    // if (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined') {
    //   sessionStorage.setItem('isPopupVisited', 'true');
    // }


    // on modal on close
    // this.bsModalRef.content.onClose.subscribe(
    //   (res: any) => {
    //     if (res) {
    //       this._renderer.removeClass(html, 'overflow-none')
    //       console.log("Brand Modal Closing")
    //     }
    //   }
    // )

  }

  ngOnDestroy() {
    if (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('isPopupVisited');
    }

    // this.bsModalRef?.content.onClose.unsubscribe();
  }
  
}