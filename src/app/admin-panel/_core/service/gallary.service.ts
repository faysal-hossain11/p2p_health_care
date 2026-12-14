import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class GallaryService {

  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `gallary`;

  private GAL_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private GAL_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
  private GAL_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;

  private GAL_GRID = `${this.BASE_URL}/${this.END_POINT}/gallary-grid`;
  private GAL_BY_ID = `${this.BASE_URL}/${this.END_POINT}/find-by-id`;
  private GAL_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;
  // private VIDEO_PLAY_BY_ID = `${this.BASE_URL}/${this.END_POINT}/video/play`;
  private VIDEO_PLAY_BY_ID = `${this.BASE_URL}/video/gallary`;

  constructor(
    private http: HttpClient
  ) { }


  create(reqObj: any): Observable<any> {
    return this.http.post<any>(this.GAL_CREATE, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  update(reqObj: any, _id: number): Observable<any> {

    return this.http.put<any>(this.GAL_UPDATE + '/' + _id, reqObj).pipe(
      map((res: any) => {
        return res
      })
    );
  }


  delete(_id: number): Observable<any> {
    return this.http.delete<any>(this.GAL_DELETE + '/' + _id).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  getList(reqObj: any): Observable<any> {
    return this.http.post<any>(this.GAL_GRID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.GAL_BY_ID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getDataTableUrl(): any {
    return this.GAL_DT_GRID;
  }


  playVideoById(_reqParama: any): any {
    return this.VIDEO_PLAY_BY_ID + '/' + _reqParama.videoName;
  }



}
