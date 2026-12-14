import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { packageModel } from '../models/packages-model';

@Injectable({
  providedIn: 'root'
})
export class CompanyService {
  // _DOCTORLIST_URL: ``;
  _blog_list_url = 'assets/json/blogs.json';
  private _job_list_url = 'assets/json/jobs.json';
  private _lookup_list_url = 'assets/json/lookup-typeName.json'
  private _feature_type_url = 'json/feature-type.json';
  private _packageUrl = 'assets/json/packages.json';
  private _itemTypeUrl = 'assets/json/itemType.json';
  private _menusUrl = 'assets/json/menus.json';

  constructor(
    private httpClient: HttpClient
  ) { }

  getItemType(): Observable<any> {
    return this.httpClient.get<any>(this._itemTypeUrl).pipe(
      map((data: any)=> data)
    );
  }

  // this method is for header navigation banner footer and themes
  getCompanyVariable(): Observable<any> {
    return this.httpClient.get<any>('assets/json/companyVariables.json').pipe(
        map((data: any) => data)
    );
  }

  // all data from json 
  getCompanyInfo(): Observable<any> {
    return this.httpClient.get<any>('assets/json/companyInfo.json').pipe(
        map((data: any) => data)
    );
  }

  getMenus(): Observable<any> {
    return this.httpClient.get<any>(this._menusUrl).pipe(
        map((data: any) => data)
    );
  }

  // getCompanyByProperty(property:string): Observable<any> {
  //   const specificData = this.httpClient.get<any>('assets/json/companyInfo.json')

  //   if(specificData.hasOwnProperty(property)){
  //     return specificData[property];
  //   }else{
  //     return specificData.pipe(
  //       map((data: any) => data.hasOwnProperty(property))
  //     );
  //   }
  // }

  
  // getDoctorList(){
  //   return this.httpClient.get<any>(_DOCTORLIST_URL).pipe(
  //     map((data: any) => data)
  //   );
  // }

  // Blogs List ====
  getBlogList():Observable<any>{
    return this.httpClient.get<any>(this._blog_list_url).pipe(
      map((data: any) => data)
    );
  }
  getSpecificBlog(id:number):Observable<any>{
    return this.httpClient.get<any>(this._blog_list_url).pipe(
      map((data: any) => {
       return data.blogs.find((item:any) => Number(item.id) === id)
      })
    );
  }


  // Job List ====
  getJobList():Observable<any>{
    
    return this.httpClient.get<any>(this._job_list_url).pipe(
      map((data: any) => data)
    );
  }
  getSpecificJob(id:number):Observable<any>{
    return this.httpClient.get<any>(this._job_list_url).pipe(
      map((data: any) => {
       return data.jobs.find((item:any) => Number(item.id) === id)
      })
    );
  }

  getLookupType():Observable<any> {
    return this.httpClient.get<any>(this._lookup_list_url).pipe(
      map((data:any)=>data)
    );

  }

  getFetureType(): Observable < any > {
    return this.httpClient.get<any>(this._feature_type_url).pipe(
      map((data:any)=>data)
    );
  }


  // Package Info ====
  getPackageInfo():Observable<any>{
    return this.httpClient.get<packageModel[]>(this._packageUrl);
  }

}