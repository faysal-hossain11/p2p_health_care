import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CompanyInfoService {

  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `company-info`;
  private END_POINT_FREE = `fapi`;
  private COMPANY_INFO_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private COMPANY_INFO_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
  private COMPANY_INFO_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;
  private COMPANY_INFO_GRID = `${this.BASE_URL}/${this.END_POINT}/company-info-grid`;
  private COMPANY_INFO_BY_ID = `${this.BASE_URL}/${this.END_POINT}/find-by-id`;
  private COMPANY_INFO_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/company-info-list`;
  private COMPANY_INFO_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;

  constructor(
    private http: HttpClient
  ) { }

  create(reqObj: any): Observable<any> {
    return this.http.post<any>(this.COMPANY_INFO_CREATE, reqObj).pipe(
      map((res: any) => {
        return res;
      })
    );
  }

  update(reqObj: any, _id: number): Observable<any> {
    return this.http.put<any>(this.COMPANY_INFO_UPDATE + '/' + _id, reqObj).pipe(
      map((res: any) => {
        return res;
      })
    );
  }

  delete(_id: number): Observable<any> {
    return this.http.delete<any>(this.COMPANY_INFO_DELETE + '/' + _id).pipe(
      map((res: any) => {
        return res;
      })
    )
  }

  getCompanyGrid(reqObj: any): Observable<any> {
    return this.http.post<any>(this.COMPANY_INFO_GRID, reqObj).pipe(
      map((res: any) => {
        return res;
      })
    )
  }

  getById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.COMPANY_INFO_BY_ID, reqObj).pipe(
      map((res: any) => {
        return res;
      })
    )
  }

  getCompanyInfoList(reqObj: any): Observable<any> {
    return this.http.get<any>(this.COMPANY_INFO_LIST, reqObj).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  getDataTableUrl(): any {
    return this.COMPANY_INFO_DT_GRID;
  }


}
