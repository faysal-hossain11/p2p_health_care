import { Injectable } from '@angular/core';
import {
  Router, Resolve,
  RouterStateSnapshot,
  ActivatedRouteSnapshot
} from '@angular/router';
import { Observable, of } from 'rxjs';
import { CompanyInfoService } from '../services/companyInfo.service';

@Injectable({
  providedIn: 'root'
})
export class ReferenceLatTestResolver implements Resolve<boolean> {
  
  constructor(private companyInfoService: CompanyInfoService) { }

  resolve(route: ActivatedRouteSnapshot) {
    const title = String(route.paramMap.get('title'));
    return this.companyInfoService.getReferenceLabByTitle(title!);
  }

}
