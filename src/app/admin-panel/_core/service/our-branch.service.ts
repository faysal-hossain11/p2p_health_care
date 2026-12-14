import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CustomizeCookieService } from '../../../service/customize-cookie.service';

@Injectable({
  providedIn: 'root'
})
export class OurBranchService {

  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `our-branch`;
  
  // Endpoints
  private BRANCH_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private BRANCH_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
  private BRANCH_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;
  private BRANCH_GRID = `${this.BASE_URL}/${this.END_POINT}/branch-grid`;
  private BRANCH_BY_ID = `${this.BASE_URL}/${this.END_POINT}/find-by-id`;
  private BRANCH_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;

  constructor(
    private http: HttpClient,
    private cookie: CustomizeCookieService,
  ) { }

  create(reqObj: any): Observable<any> {
    return this.http.post<any>(this.BRANCH_CREATE, reqObj)
      .pipe(
        map((res: any) => {
          return res;
        })
      );
  }

  update(reqObj: any, _id: number): Observable<any> {
    return this.http.put<any>(`${this.BRANCH_UPDATE}/${_id}`, reqObj).pipe(
      map((res: any) => {
        return res;
      })
    );
  }

  delete(_id: number): Observable<any> {
    return this.http.delete<any>(`${this.BRANCH_DELETE}/${_id}`).pipe(
      map((res: any) => {
        return res;
      })
    );
  }

  getGrid(reqObj: any): Observable<any> {
    return this.http.post<any>(this.BRANCH_GRID, reqObj)
      .pipe(
        map((res: any) => {
          return res;
        })
      );
  }

  getById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.BRANCH_BY_ID, reqObj)
      .pipe(
        map((res: any) => {
          return res;
        })
      );
  }

  getDataTableUrl(): string {
    return this.BRANCH_DT_GRID;
  }
}