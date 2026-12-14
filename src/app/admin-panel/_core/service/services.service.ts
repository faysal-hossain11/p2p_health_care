import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ServicesService {

  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `services`;
  private END_POINT_FREE = `fapi`;
  private SERVICE_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private SERVICE_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
  private SERVICE_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;
  private SERVICE_GRID = `${this.BASE_URL}/${this.END_POINT}/service-gird`;
  private SERVICE_FIND_BY_ID = `${this.BASE_URL}/${this.END_POINT}/find-by-id`;
  private SERVICE_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/find-service-list`;
  private GET_SERVICE_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/service-list`;
  private SERVICE_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;

  constructor(
    private http: HttpClient,
  ) { }

  create(reqObj: any): Observable<any> {
    return this.http.post<any>(this.SERVICE_CREATE, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  update(reqObj: any, _id: number): Observable<any> {

    return this.http.put<any>(this.SERVICE_UPDATE + '/' + _id, reqObj).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  delete(_id: number): Observable<any> {
    return this.http.delete<any>(this.SERVICE_DELETE + '/' + _id).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  getGrid(reqObj: any): Observable<any> {
    return this.http.post<any>(this.SERVICE_GRID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getList(): Observable<any> {
    return this.http.get<any>(this.GET_SERVICE_LIST)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.SERVICE_FIND_BY_ID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  findServiceList(reqObj: any): Observable<any> {
    return this.http.post<any>(this.SERVICE_LIST, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getDataTableUrl(): any {
    return this.SERVICE_DT_GRID;
  }



}
