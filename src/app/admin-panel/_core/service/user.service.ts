import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private BASE_URL = `${environment.baseUrl}${environment.authApiUrl}`;
  private END_POINT = `auth-api`;
  private END_POINT_FREE = `fapi`;
   
   private USER_GRID = `${this.BASE_URL}/${this.END_POINT}/user-grid`;
   private USER_NAME = `${this.BASE_URL}/${this.END_POINT}/user-name`;   
   private USER_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
   private USER_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
  private DEPT_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;

  
  // private DEPT_GRID = `${this.BASE_URL}/${this.END_POINT}/department-grid`;
  // private DEPT_BY_ID = `${this.BASE_URL}/${this.END_POINT}/find-by-id`;
  // private DEPT_BY_ID_OPEN = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/open-find-by-id`;

  private USER_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;

  constructor(
    private http: HttpClient
  ) { }


  create(reqObj: any): Observable<any> {
    return this.http.post<any>(this.USER_CREATE, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  update(reqObj: any, _id: number): Observable<any> {

    return this.http.put<any>(this.USER_UPDATE + '/' + _id, reqObj).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  updateUserId(reqObj: any, userId: string): Observable<any> {

    return this.http.put<any>(this.USER_UPDATE + '/' + userId, reqObj).pipe(
      map((res: any) => {
        return res
      })
    );
  }


  delete(_id: number): Observable<any> {
    return this.http.delete<any>(this.DEPT_DELETE + '/' + _id).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  // getDepartmentGrid(reqObj: any): Observable<any> {
  //   return this.http.post<any>(this.DEPT_GRID, reqObj)
  //     .pipe(
  //       map((res: any) => { 
  //         // console.log(res);
  //         return res
  //       })
  //     );
  // }

  getUserGrid(reqObj: any): Observable<any> {
    return this.http.post<any>(this.USER_GRID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  checkUserName(username: any): Observable <any> {
    // console.log('username', username);
    return this.http.post<any>(this.USER_NAME, {'userName': username} ).pipe(
      map((res:any)=>{
        return res
      })
    );
  }

  // getDepartmentById_BACK(reqObj: any): Observable<any> {
  //   return this.http.post<any>(this.DEPT_BY_ID, reqObj)
  //     .pipe(
  //       map((res: any) => {
  //         return res
  //       })
  //     );
  // }

  // getDepartmentById(reqObj: any): Observable<any> {
  //   return this.http.post<any>(this.DEPT_BY_ID_OPEN, reqObj)
  //     .pipe(
  //       map((res: any) => {
  //         return res
  //       })
  //     );
  // }

  

  findUserDataTableUrl(): any {
    return this.USER_DT_GRID;
  }


}
