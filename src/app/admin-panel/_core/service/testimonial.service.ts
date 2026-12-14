import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TestimonialService {

  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `testimonial`;
  private END_POINT_FREE = `fapi`;

  private TESTIMONIAL_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private TESTIMONIAL_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
  private TESTIMONIAL_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;
  private TESTIMONIAL_GRID = `${this.BASE_URL}/${this.END_POINT}/testimonial-grid`;
  private TESTIMONIAL_BY_ID = `${this.BASE_URL}/${this.END_POINT}/find-by-id`;
  private TESTIMONIAL_List = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/testimonial-list`;
  private TESTIMONIAL_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;


  constructor(
    private http: HttpClient
  ) { }



  create(reqObj: any): Observable<any> {
    return this.http.post<any>(this.TESTIMONIAL_CREATE, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  update(reqObj: any, _id: number): Observable<any> {

    return this.http.put<any>(this.TESTIMONIAL_UPDATE + '/' + _id, reqObj).pipe(
      map((res: any) => {
        return res
      })
    );
  }


  delete(_id: number): Observable<any> {
    return this.http.delete<any>(this.TESTIMONIAL_DELETE + '/' + _id).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  getGrid(reqObj: any): Observable<any> {
    return this.http.post<any>(this.TESTIMONIAL_GRID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  findById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.TESTIMONIAL_BY_ID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }



  findTestimonialList(reqObj: any): Observable<any> {
    return this.http.post<any>(this.TESTIMONIAL_List, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }


  getDataTableUrl(): any {
    return this.TESTIMONIAL_DT_GRID;
  }

}
