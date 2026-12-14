import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class faqService {

  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `faq`;
  private END_POINT_FREE = `fapi`;

  private FAQ_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private FAQ_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
  private FAQ_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;

  private FAQ_GRID = `${this.BASE_URL}/${this.END_POINT}/lookup-grid`;
  private FAQ_BY_ID = `${this.BASE_URL}/${this.END_POINT}/find-by-id`;
  private FAQ_List = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/find-faq-list`;

  private FAQ_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;

 

  constructor(
    private http: HttpClient
  ) { }

 

  create(reqObj: any): Observable<any> {
    return this.http.post<any>(this.FAQ_CREATE, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  update(reqObj: any, _id: number): Observable<any> {

    return this.http.put<any>(this.FAQ_UPDATE + '/' + _id, reqObj).pipe(
      map((res: any) => {
        return res
      })
    );
  }


  delete(_id: number): Observable<any> {
    return this.http.delete<any>(this.FAQ_DELETE + '/' + _id).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  getGrid(reqObj: any): Observable<any> {
    return this.http.post<any>(this.FAQ_GRID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.FAQ_BY_ID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }



  finFaqList(reqObj: any): Observable<any> {
    return this.http.post<any>(this.FAQ_List, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }


  getDataTableUrl(): any {
    return this.FAQ_DT_GRID;
  }


}
