import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CustomizeCookieService } from '../../../service/customize-cookie.service';

@Injectable({
  providedIn: 'root'
})
export class BannerService {



  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `banner`;
  private END_POINT_FREE = `fapi`;
  private BANNER_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private BANNER_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
  private BANNER_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;
  private BANNER_GRID = `${this.BASE_URL}/${this.END_POINT}/blog-grid`;
  private BANNER_BY_ID = `${this.BASE_URL}/${this.END_POINT}/find-by-id`;
  // private BANNER_List = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/find-blog-list`;
  private BANNER_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;


  constructor(
    private http: HttpClient,
    private cookie: CustomizeCookieService,
  ) { }



  create(reqObj: any): Observable<any> {

    var access_token_cookie = this.cookie.get('accessToken');

    const tokenString = localStorage.getItem('tokenInfo');
    const tokens = tokenString ? JSON.parse(tokenString) : null;

    // console.log("access_token_cookie", access_token_cookie)
    // console.log("access_token_storage", tokens.accessToken)

    return this.http.post<any>(this.BANNER_CREATE, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  update(reqObj: any, _id: number): Observable<any> {

    return this.http.put<any>(this.BANNER_UPDATE + '/' + _id, reqObj).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  delete(_id: number): Observable<any> {
    return this.http.delete<any>(this.BANNER_DELETE + '/' + _id).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  getGrid(reqObj: any): Observable<any> {
    return this.http.post<any>(this.BANNER_GRID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.BANNER_BY_ID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }


  // findBlogList(reqObj: any): Observable<any> {
  //   return this.http.post<any>(this.BANNER_List, reqObj)
  //     .pipe(
  //       map((res: any) => {
  //         return res
  //       })
  //     );
  // }


  getDataTableUrl(): any {
    return this.BANNER_DT_GRID;
  }

}
