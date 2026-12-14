import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PackageService {

  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `package`;

  private PAC_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private PAC_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;
  private PAC_BAT_CREATE = `${this.BASE_URL}/${this.END_POINT}/batch-create`;
  private PAC_GRID_LIST = `${this.BASE_URL}/${this.END_POINT}/package-grid`;
  private PAC_CUS_LIST = `${this.BASE_URL}/${this.END_POINT}/customPackgrid`;
  private PAC_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;
  private PAC_BY_ID =  `${this.BASE_URL}/${this.END_POINT}/find-by-id`;

  constructor(
    private http : HttpClient
  ) { }

  create(reqObj: any): Observable<any> {
    return this.http.post<any>(this.PAC_CREATE, reqObj)
    .pipe(
      map((res:any)=>
      {
        return res
      })
    );
  }

  getPackageList(reqObj: any): Observable<any>{
    return this.http.post<any>(this.PAC_GRID_LIST,reqObj)
    .pipe(
      map((res: any)=>{
        return res
      })
    );
  }

  getPackCusList(reqObj: any): Observable<any>{
    return this.http.post<any>(this.PAC_CUS_LIST, reqObj)
    .pipe(
      map((res: any)=>{
        return res
      })
    );
  }



  getDataTableUrl(): any {
    return this.PAC_DT_GRID;
  };

  createBatch(packages: any) {
    return this.http.post<any>(this.PAC_BAT_CREATE, packages)
  };

  delete (_id: number): Observable<any> {
    return this.http.delete<any>(this.PAC_DELETE + '/' +_id).pipe(
      map((res:any)=>{
        return res
      })
    );
  }

  getById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.PAC_BY_ID, reqObj)
    .pipe(
      map((res: any)=> {
        return res
      })
    );
  }

  



}
