import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PackagesnService {

  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `packages`;
  private END_POINT_FREE = `fapi`;

  private PACKAGES_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private PACKAGES_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
  private PACKAGES_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;
  private PACKAGES_GRID = `${this.BASE_URL}/${this.END_POINT}/package-grid`;
  private PACKAGES_BY_ID = `${this.BASE_URL}/${this.END_POINT}/find-by-id`;
  private PACKAGES_List = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/find-package-list`;
  private PACKAGES_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;

  constructor(
    private http: HttpClient
  ) { }

  create(reqObj: any): Observable<any> {
    return this.http.post<any>(this.PACKAGES_CREATE, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  update(reqObj: any, _id: number): Observable<any> {

    return this.http.put<any>(this.PACKAGES_UPDATE + '/' + _id, reqObj).pipe(
      map((res: any) => {
        return res
      })
    );
  }


  delete(_id: number): Observable<any> {
    return this.http.delete<any>(this.PACKAGES_DELETE + '/' + _id).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  getGrid(reqObj: any): Observable<any> {
    return this.http.post<any>(this.PACKAGES_GRID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  findById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.PACKAGES_BY_ID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }



  findPackageList(reqObj: any): Observable<any> {
    return this.http.post<any>(this.PACKAGES_List, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }


  getDataTableUrl(): any {
    return this.PACKAGES_DT_GRID;
  }

}
