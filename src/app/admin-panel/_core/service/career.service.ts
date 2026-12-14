import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class CareerService {


  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `career`;
  private END_POINT_FREE = `fapi`;
  private CAREER_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private CAREER_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
  private CAREER_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;
  private CAREER_GRID = `${this.BASE_URL}/${this.END_POINT}/career-grid`;
  private CAREER_BY_ID = `${this.BASE_URL}/${this.END_POINT}/find-by-id`;
  private CAREER_List = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/find-career-list`;
  private CAREER_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;

  constructor(
    private http: HttpClient
  ) { }

  create(reqObj: any): Observable<any> {
    return this.http.post<any>(this.CAREER_CREATE, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  update(reqObj: any, _id: number): Observable<any> {

    return this.http.put<any>(this.CAREER_UPDATE + '/' + _id, reqObj).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  delete(_id: number): Observable<any> {
    return this.http.delete<any>(this.CAREER_DELETE + '/' + _id).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  getGrid(reqObj: any): Observable<any> {
    return this.http.post<any>(this.CAREER_GRID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.CAREER_BY_ID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }



  findCareerList(reqObj: any): Observable<any> {
    return this.http.post<any>(this.CAREER_List, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }


  getDataTableUrl(): any {
    return this.CAREER_DT_GRID;
  }

}
