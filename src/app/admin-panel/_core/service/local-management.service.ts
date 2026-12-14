import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LocalManagementService {

  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `local-management`;
  private END_POINT_FREE = `fapi`;
  private LOCAL_MANAGEMENT_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private LOCAL_MANAGEMENT_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
  private LOCAL_MANAGEMENT_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;
  private LOCAL_MANAGEMENT_GRID = `${this.BASE_URL}/${this.END_POINT}/local-management-grid`;
  private LOCAL_MANAGEMENT_BY_ID = `${this.BASE_URL}/${this.END_POINT}/find-by-id`;
  private LOCAL_MANAGEMENT_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/find-local-management-list`;
  private LOCAL_MANAGEMENT_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;


  constructor(
    private http: HttpClient,
  ) { }



  create(reqObj: any): Observable<any> {
    return this.http.post<any>(this.LOCAL_MANAGEMENT_CREATE, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  update(reqObj: any, _id: number): Observable<any> {

    return this.http.put<any>(this.LOCAL_MANAGEMENT_UPDATE + '/' + _id, reqObj).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  delete(_id: number): Observable<any> {
    return this.http.delete<any>(this.LOCAL_MANAGEMENT_DELETE + '/' + _id).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  getGrid(reqObj: any): Observable<any> {
    return this.http.post<any>(this.LOCAL_MANAGEMENT_GRID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.LOCAL_MANAGEMENT_BY_ID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }


  findLocalManagementList(reqObj: any): Observable<any> {
    return this.http.post<any>(this.LOCAL_MANAGEMENT_LIST, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }


  getDataTableUrl(): any {
    return this.LOCAL_MANAGEMENT_DT_GRID;
  }


}
