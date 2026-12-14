import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SpecialityService {

  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `speciality`;
  private END_POINT_FREE = `fapi`;

  private SPECIALITY_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private SPECIALITY_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
  private SPECIALITY_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;

  private SPECIALITY_GRID = `${this.BASE_URL}/${this.END_POINT}/speciality-grid`;
  private SPECIALITY_BY_ID = `${this.BASE_URL}/${this.END_POINT}/find-by-id`;
  private SPECIALITY_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/find-speciality-list`;

  private SPECIALITY_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;

  constructor(
    private http: HttpClient
  ) { }


  create(reqObj: any): Observable<any> {
    return this.http.post<any>(this.SPECIALITY_CREATE, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  update(reqObj: any, _id: number): Observable<any> {
    return this.http.put<any>(this.SPECIALITY_UPDATE + '/' + _id, reqObj).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  delete(_id: number): Observable<any> {
    return this.http.delete<any>(this.SPECIALITY_DELETE + '/' + _id).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  getSpecialityList(reqObj: any): Observable<any> {
    return this.http.post<any>(this.SPECIALITY_GRID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  finSpecialityList(reqObj: any): Observable<any> {
    return this.http.post<any>(this.SPECIALITY_LIST, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.SPECIALITY_BY_ID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getDataTableUrl(): any {
    return this.SPECIALITY_DT_GRID;
  }


}
