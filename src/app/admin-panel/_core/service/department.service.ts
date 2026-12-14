import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DepartmentService {

  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `departments`;
  private END_POINT_FREE = `fapi`;
  private DEPT_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private DEPT_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
  private DEPT_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;
  private DEPT_GRID = `${this.BASE_URL}/${this.END_POINT}/department-grid`;
  private DEPT_BY_ID = `${this.BASE_URL}/${this.END_POINT}/find-by-id`;
  private DEPT_BY_SLUG = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/find-by-slug`;
  private DEPT_BY_ID_OPEN = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/open-find-by-id`;
  private DEPT_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;
  private DEPT_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/department-list`;


  constructor(
    private http: HttpClient
  ) { }

  create(reqObj: any): Observable<any> {
    return this.http.post<any>(this.DEPT_CREATE, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  update(reqObj: any, _id: number): Observable<any> {

    return this.http.put<any>(this.DEPT_UPDATE + '/' + _id, reqObj).pipe(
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

  getDepartmentGrid(reqObj: any): Observable<any> {
    return this.http.post<any>(this.DEPT_GRID, reqObj)
      .pipe(
        map((res: any) => { 
          // console.log(res);
          return res
        })
      );
  }

  getDepartmentList(): Observable<any> {
    return this.http.get<any>(this.DEPT_LIST)
      .pipe(
        map((res: any) => { 
          return res
        })
      );
  }

  // getDepartmentGrid(): Observable<any> {
  //   return this.http.get<any>(this.DEPT_GRID)
  //     .pipe(
  //       map((res: any) => { 
  //         console.log(res);
  //         return res
  //       })
  //     );
  // }

  getDepartmentById_BACK(reqObj: any): Observable<any> {
    return this.http.post<any>(this.DEPT_BY_ID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getDepartmentById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.DEPT_BY_ID_OPEN, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getDepartmentBySlug(reqObj: any): Observable<any> {
    return this.http.post<any>(this.DEPT_BY_SLUG, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  

  getDepartmentDataTableUrl(): any {
    return this.DEPT_DT_GRID;
  }



  saveSectionTitle(payload: { deptName: string; sectionTitle: string }) {
  return this.http.post(`${this.BASE_URL}/${this.END_POINT}/save-section-title`, payload);
}

  getSectionTitle(): Observable<any> {
    return this.http.get(`${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/get-section-title`);
  }


}
