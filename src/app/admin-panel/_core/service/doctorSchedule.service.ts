import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DoctorScheduleService {

  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;

  private END_POINT = `doctorSchedule`;
  private END_POINT_FREE = `fapi`;


  private DOCTOR_SCHEDUL_GRID = `${this.BASE_URL}/${this.END_POINT}/data-grid`;
  private DELETE_SCHEDULES = `${this.BASE_URL}/${this.END_POINT}/delete-schedules`;





  constructor(
    private http: HttpClient
  ) { }


  doctorScheduleGrid(): any {
    return this.DOCTOR_SCHEDUL_GRID;
  }

  // singleDelete(obj: any): Observable<any> {
  //   return this.http.post<any>(this.DELETE_SCHEDULES, obj).pipe(
  //     map((data: any) => data)
  //   )
  // }

deleteSchedules(obj: any): Observable<any> {
    return this.http.post<any>(this.DELETE_SCHEDULES, obj).pipe(
      map((data: any) => data)
    )
  }
  
}
