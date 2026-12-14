import { Injectable } from '@angular/core';
import {
  Router, Resolve,
  RouterStateSnapshot,
  ActivatedRouteSnapshot
} from '@angular/router';
import { CompanyInfoService } from '../services/companyInfo.service';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BlogResolver implements Resolve<any> {
  // constructor(private companyInfoService: CompanyInfoService) {}

  // resolve(route: ActivatedRouteSnapshot) {
  //   const id = Number(route.paramMap.get('id'));
  //   return this.companyInfoService.getSpecificBlog(id!);
  // }

  // resolve(route: ActivatedRouteSnapshot): Observable<any> {
  //   const id = Number(route.paramMap.get('id'));

  //   return this.companyInfoService.getBlogs().pipe(
  //     map(blogs => blogs.find((item: any) => Number(item.id) === id))
  //   );
  // }

  constructor(private companyInfoService: CompanyInfoService) { }

  resolve(route: ActivatedRouteSnapshot) {
    const title = String(route.paramMap.get('title'));
    return this.companyInfoService.getSpecificBlogTitle(title!);
  }
}
