import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BlogsService {

  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `blogs`;
  private END_POINT_FREE = `fapi`;

  private BLOG_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private BLOG_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
  private BLOG_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;
  private BLOG_GRID = `${this.BASE_URL}/${this.END_POINT}/blogs-grid`;
  private BLOG_BY_ID = `${this.BASE_URL}/${this.END_POINT}/find-by-id`;
  private BLOG_List = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/find-blog-list`;
  private BLOG_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;
  private VIDEO_PLAY_BY_ID = `${this.BASE_URL}/video/gallary`;


  constructor(
    private http: HttpClient
  ) { }



  create(reqObj: any): Observable<any> {
    return this.http.post<any>(this.BLOG_CREATE, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  update(reqObj: any, _id: number): Observable<any> {

    return this.http.put<any>(this.BLOG_UPDATE + '/' + _id, reqObj).pipe(
      map((res: any) => {
        return res
      })
    );
  }


  delete(_id: number): Observable<any> {
    return this.http.delete<any>(this.BLOG_DELETE + '/' + _id).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  getGrid(reqObj: any): Observable<any> {
    return this.http.post<any>(this.BLOG_GRID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.BLOG_BY_ID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }



  findBlogList(reqObj: any): Observable<any> {
    return this.http.post<any>(this.BLOG_List, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }


  getDataTableUrl(): any {
    return this.BLOG_DT_GRID;
  }

  playVideoById(_reqParama: any): any {
    return this.VIDEO_PLAY_BY_ID + '/' + _reqParama.videoName;
  }


}
