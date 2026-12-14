import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RolePermissionService {
  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `rolePermission`;

  private ROLE_PERMISSION_GRID = `${this.BASE_URL}/${this.END_POINT}/role-permission-grid`;
  private ROLE_PERMISSION_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;
  private ROLE_PERMISSION_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private ROLE_PERMISSION_UPDATE =  `${this.BASE_URL}/${this.END_POINT}/update`;
  private ROLE_PERMISSION_BY_ID = `${this.BASE_URL}/${this.END_POINT}/find-by-id`;
  private ROLE_PERMISSION_BY_NAME= `${this.BASE_URL}/${this.END_POINT}/find-by-name`;
  private ROLE_PERMISSION_BY_GRANT = `${this.BASE_URL}/${this.END_POINT}/find-grant-features`;
  private ROLE_PERMISSION_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;
  constructor(
    private http: HttpClient
  ) { }

    create(reqObj:any): Observable<any>{
      return this.http.post<any>(this.ROLE_PERMISSION_CREATE,reqObj)
      .pipe (
        map((res:any)=> {
          return res
        })
      );
    }

    update(reqObj: any, _id: number): Observable<any>{
      return this.http.put<any>(this.ROLE_PERMISSION_UPDATE + '/' + _id, reqObj).pipe(
        map((res:any)=> {
          return res
        })
      );
    }

    delete(_id:number): Observable<any> {
      return this.http.delete<any>(this.ROLE_PERMISSION_DELETE + '/' + _id ).pipe(
        map((res: any)=> {
          return res
        })
      );
    }
    getRolePermissionList(reqObj:any): Observable<any> {
      return this.http.post<any>(this.ROLE_PERMISSION_GRID, reqObj)
      .pipe(
        map((res: any)=> 
        {
          return res
        })
      );
    }



    getDateTableUrl(): any {
      return this.ROLE_PERMISSION_DT_GRID;
    };

    getById(reqObj: any): Observable<any> {
      return this.http.post<any>(this.ROLE_PERMISSION_BY_ID, reqObj)
      .pipe(
        map((res: any)=> {
          return res
        })
      );
    }

    getByName(reqObj: any): Observable<any> {
      return this.http.post<any>(this.ROLE_PERMISSION_BY_NAME, reqObj)
      .pipe (
        map((res: any)=> {
          return res
        })
      );
    }

    getByGrant(reqObj:any): Observable<any> {
      return this.http.post<any>(this.ROLE_PERMISSION_BY_GRANT, reqObj)
      .pipe(
        map((res: any)=> {
          return res
        })
      );
    }

}


