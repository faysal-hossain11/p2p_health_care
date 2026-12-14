import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AppointmentModel } from '../models/appointment.model';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  createAppointment(arg0: AppointmentModel) {
    throw new Error('Method not implemented.');
  }
  checkMobileNumber(mobile: any, date: any): Observable<unknown> {
    throw new Error('Method not implemented.');
  }

  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `appointment`;
  private APPOINTMENT_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private APPOINTMENT_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
  private APPOINTMENT_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;
  private APPOINTMENT_GRID = `${this.BASE_URL}/${this.END_POINT}/appointment-grid`;
  private APPOINTMENT_FIND_BY_ID = `${this.BASE_URL}/${this.END_POINT}/find-by-id`;
  private APPOINTMENT_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;

  constructor(
    private http: HttpClient,
  ) { }


  create(reqObj: any): Observable<any> {
    return this.http.post<any>(this.APPOINTMENT_CREATE, reqObj).pipe(
      map((res: any) => {
        return res
      })
    );
  }


  update(reqObj: any, _id: number): Observable<any> {
    return this.http.put<any>(this.APPOINTMENT_UPDATE + '/' + _id, reqObj).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  delete(_id: number): Observable<any> {
    return this.http.delete<any>(this.APPOINTMENT_DELETE + '/' + _id).pipe(
      map((res: any) => {
        return res
      })
    );
  }

  getGrid(reqObj: any): Observable<any> {
    return this.http.post<any>(this.APPOINTMENT_GRID, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }

  getById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.APPOINTMENT_FIND_BY_ID, reqObj)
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
    return this.APPOINTMENT_DT_GRID;
  }



}
