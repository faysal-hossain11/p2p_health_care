import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UserRoleService {
  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `userRole`;

  private ROLE_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private ROLE_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;
  private ROLE_List = `${this.BASE_URL}/${this.END_POINT}/list`;
  private ROLE_GRID = `${this.BASE_URL}/${this.END_POINT}/role-grid`;
  private ROLE_BY_ID = `${this.BASE_URL}/${this.END_POINT}/find-by-id`;
  private ROLE_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;
  private ROLE_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;

  
  constructor(
    private http: HttpClient
  ) { }

  create(reqObj: any): Observable<any> {
    return this.http.post<any>(this.ROLE_CREATE, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getRoleGrid(reqObj: any): Observable<any> {
    return this.http.post<any>(this.ROLE_GRID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.ROLE_BY_ID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  delete(_id: number): Observable<any> {
    return this.http.delete<any>(this.ROLE_DELETE + '/' + _id).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  update(reqObj: any, _id: number): Observable<any> {
    return this.http.put<any>(this.ROLE_UPDATE + '/' + _id, reqObj).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  getDataTableUrl(): any {
    return this.ROLE_DT_GRID;
  };
};




