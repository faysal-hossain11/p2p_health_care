import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PopupService {

  
    private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
    private END_POINT = `popup`;
    private END_POINT_FREE = `fapi`;
    private POPUP_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
    private POPUP_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
    private POPUP_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;
    private POPUP_GRID = `${this.BASE_URL}/${this.END_POINT}/popup-grid`;
    private POPUP_BY_ID = `${this.BASE_URL}/${this.END_POINT}/find-by-id`;
    private POPUP_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/find-popup-list`;
    private POPUP_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;
  
  
    constructor(
      private http: HttpClient,
    ) { }
  
  
  
    create(reqObj: any): Observable<any> {
      return this.http.post<any>(this.POPUP_CREATE, reqObj)
        .pipe(
          map((res: any) => {
            return res
          })
        );
    }
  
    update(reqObj: any, _id: number): Observable<any> {
  
      return this.http.put<any>(this.POPUP_UPDATE + '/' + _id, reqObj).pipe(
        map((res: any) => {
          return res
        })
      );
    }
  
    delete(_id: number): Observable<any> {
      return this.http.delete<any>(this.POPUP_DELETE + '/' + _id).pipe(
        map((res: any) => {
          return res
        })
      );
    }
  
    getGrid(reqObj: any): Observable<any> {
      return this.http.post<any>(this.POPUP_GRID, reqObj)
        .pipe(
          map((res: any) => {
            return res
          })
        );
    }
  
    getById(reqObj: any): Observable<any> {
      return this.http.post<any>(this.POPUP_BY_ID, reqObj)
        .pipe(
          map((res: any) => {
            return res
          })
        );
    }
  
  
    findPopupList(reqObj: any): Observable<any> {
      return this.http.post<any>(this.POPUP_LIST, reqObj)
        .pipe(
          map((res: any) => {
            return res
          })
        );
    }
  
  
    getDataTableUrl(): any {
      return this.POPUP_DT_GRID;
    }


}
