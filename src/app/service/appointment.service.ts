import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { AppointmentModel } from '../admin-panel/_core/models/appointment.model';
import { AppointmentSerializers } from '../admin-panel/_core/serializers/appointment.serializer';
import { ResourceService } from '../admin-panel/_core/service/resource.service';
import { environment } from '../../environments/environment';


@Injectable({
  providedIn: 'root'
})
//export class AppointmentService extends ResourceService<AppointmentModel>
export class AppointmentService extends ResourceService<AppointmentModel> {

  
  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
    private END_POINT = `onlineAppointment`;
    private END_POINT_FREE = `fapi/onlineAppointment`;
  
   private APPOINTMENT_SAVE = `${this.BASE_URL}/${this.END_POINT_FREE}/create`;
   private APPOINT_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/appointment-dataTable`;
  private APPIONT_MOB = `${this.BASE_URL}/${this.END_POINT_FREE}/find-by-mob`;
   
  // setup simple regex for white listed characters
  // phoneNumberValidator = "/^(?=\d{10,11}$)0[128]\d{8,9}/";

  constructor(
    private http:HttpClient,
    private appointmentSerializers: AppointmentSerializers
  ) {
    super(http,'','', appointmentSerializers);
  }

  // createAppointment() {
  //   return this.http.post().pipe(
  //       map((data: any) => data
  //     ));
  createAppointment(_appointment: AppointmentModel) {
  // }

    return this.http.post(this.APPOINTMENT_SAVE, _appointment).pipe(
        map((data: any) => data
      ));

  }

  getAppointmentDataTableUrl(){
    return this.APPOINT_DT_GRID;
  }

  // checkMobileAvailability(mobile: string, date: string): Observable <{available: boolean}> {
  //   const url= `${this.BASE_URL}/${this.END_POINT}/check-mobile-availability`;
  //   const queryParams= `?mobile=${mobile}&date=${date}`;
  //   return this.http.get<{ available: boolean; }>(url + queryParams) as unknown as  Observable <{ available: boolean }>;
  // }

  // checkMobileNumber(mobile: any): Observable <any>{
  //   return this.http.post<any>(this.APPIONT_MOB, {'mobile': mobile}).pipe(
  //     map((res:any)=>{
  //       return res
  //     })
  //   );
  // }
  checkMobileNumber(mobile: string, date: string): Observable<any> {
    return this.http.post<any>(this.APPIONT_MOB, { mobile, date }).pipe(
      map((res: any) => {
        return res;
      })
    );
  }
  
}
