import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})

export class KeyPointsService {

  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `lookup-key-points`;
  private END_POINT_FREE = `fapi`;

  private LOOKUP_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private LOOKUP_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
  private LOOKUP_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;

  private LOOKUP_GRID = `${this.BASE_URL}/${this.END_POINT}/lookup-grid`;
  private LOOKUP_GRID_BY_ID = `${this.BASE_URL}/${this.END_POINT}/lookup-grid-by-id`;

  private LOOKUP_BY_ID = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/find-by-id`;
  
  private LOOKUP_BY_TYPE = `${this.BASE_URL}/${this.END_POINT}/find-by-type`;
  private LOOKUP_BY_TYPE_NO = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/find-by-type-no`;
  private LOOKUP_BY_TYPE_NOS = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/find-by-type-nos`;

  private LOOKUP_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;

  private LOOKUP_TYPE_URL = `/assets/json/lookup-type.json`;
  private LOOKUP_MN_URL = `/assets/json/lookup-menu.json`;

  constructor(  
    private http: HttpClient
  ) { }

  getLookupType(): Observable<any> {
    return this.http.get<any>(this.LOOKUP_TYPE_URL);
  }

  getLookupMenu(): Observable<any> {
    return this.http.get<any>(this.LOOKUP_MN_URL);
  }

  create(reqObj: any): Observable<any> {
    return this.http.post<any>(this.LOOKUP_CREATE, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  update(reqObj: any, _id: number): Observable<any> {
    return this.http.put<any>(this.LOOKUP_UPDATE + '/' + _id, reqObj).pipe(
      map((res: any) => {
        return res
      })
    );
  }


  delete(_id: number): Observable<any> {
    return this.http.delete<any>(this.LOOKUP_DELETE + '/' + _id).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  getGrid(reqObj: any): Observable<any> {
    return this.http.post<any>(this.LOOKUP_GRID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getGridById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.LOOKUP_GRID_BY_ID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.LOOKUP_BY_ID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getByType(reqObj: any): Observable<any> {
    return this.http.post<any>(this.LOOKUP_BY_TYPE, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  findByTypeNo(reqObj: any): Observable<any> {
    return this.http.post<any>(this.LOOKUP_BY_TYPE_NO, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  findByTypeNos(reqObj: any): Observable<any> {
    return this.http.post<any>(this.LOOKUP_BY_TYPE_NOS, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getDataTableUrl(): any {
    return this.LOOKUP_DT_GRID;
  }


}
