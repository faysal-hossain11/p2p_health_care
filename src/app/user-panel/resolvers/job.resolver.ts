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
export class JobResolver implements Resolve<boolean> {
  // resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
  //   return of(true);
  // }

  constructor(
    private companyInfoService: CompanyInfoService,
  ) { }

  resolve(route: ActivatedRouteSnapshot) {
    const title = String(route.paramMap.get('title'));
    return this.companyInfoService.getSpecificJobTitle(title!);
  }

}
