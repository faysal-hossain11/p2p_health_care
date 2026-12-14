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
export class PackageResolver implements Resolve<boolean> {
  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
    return of(true);
  }

  constructor(private companyInfoService: CompanyInfoService) { }

  // resolve(route: ActivatedRouteSnapshot) {
  //   const title = String(route.paramMap.get('packNo'));
  //   // return this.companyInfoService.getSpecificBlogTitle(title!);
  //   this.
  // }


  // getPackageList() {
	// 	this.companyService.getPackageList(this.startIndex, this.length, this.searchVal, this.urls).subscribe((res) => {
	// 		if (res) {
	// 			console.log("res", res)

	// 			this.packageList = res.items;

	// 			// pagination setup
	// 			this.docObj = res.obj
	// 			this.pagination.totalItems = res.obj.recordsTotal,
	// 			this.startIndex = (this.pagination.currentPage - 1) * this.pagination.itemsPerPage
	// 			this.length = this.pagination.itemsPerPage;
	// 			this.totalPages = Math.ceil(this.pagination.totalItems / this.pagination.itemsPerPage);

	// 		}else{
	// 			console.log("Failed to load Package List")
	// 		}

	// 	})
	// }
}
