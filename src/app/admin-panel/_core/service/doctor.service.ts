import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
	providedIn: 'root'
})
export class DoctorService {

	private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
	private END_POINT = `doctors`;
	private END_POINT_FREE = `fapi`;

	private END_POINT_SHIFT = `doctorShift`;

	private END_POINT_SCHEDULE = `doctorSchedule`;


	private DOC_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
	private DOC_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
	private DOC_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;

	private DOC_GRID = `${this.BASE_URL}/${this.END_POINT}/doctor-grid`;
	private DOC_LIST = `${this.BASE_URL}/${this.END_POINT}/list`;


	private DOC_BY_ID = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/find-by-id`;
	private DOC_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;
	private DOC_SHIFTS = `${this.BASE_URL}/${this.END_POINT_SHIFT}/findShiftList`;
	private DOC_SCHEDULE_CREATE = `${this.BASE_URL}/${this.END_POINT_SCHEDULE}/create`;
	private DOC_SCHEDULE_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT_SCHEDULE}/findScheduleListByDoctorNoAndScheduleDate`;
	private DOC_SEARCH = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/find-by-name-and-id`;

	constructor(
		private http: HttpClient
	) { }


	create(reqObj: any): Observable<any> {
		return this.http.post<any>(this.DOC_CREATE, reqObj)
			.pipe(
				map((res: any) => {
					return res
				})
			);
	}

	update(reqObj: any, _id: number): Observable<any> {

		return this.http.put<any>(this.DOC_UPDATE + '/' + _id, reqObj).pipe(
			map((res: any) => {
				return res
			})
		);
	}


	delete(_id: number): Observable<any> {
		return this.http.delete<any>(this.DOC_DELETE + '/' + _id).pipe(
			map((res: any) => {
				return res
			})
		);
	}

	findDoctorList(reqObj: any): Observable<any> {
		return this.http.post<any>(this.DOC_GRID, reqObj)
			.pipe(
				map((res: any) => {
					return res
				})
			);
	}

	findDoctorLists(reqObj: any): Observable<any> {
		return this.http.post<any>(this.DOC_LIST, reqObj)
			.pipe(
				map((res: any) => {
					return res
				})
			);
	}

	getDoctorById(reqObj: any): Observable<any> {
		return this.http.post<any>(this.DOC_BY_ID, reqObj)
			.pipe(
				map((res: any) => {
					return res
				})
			);
	}

	findDoctorByCodeOrName(reqObj: any): Observable<any> {
		return this.http.post<any>(this.DOC_SEARCH, reqObj)
			.pipe(
				map((res: any) => {
					return res.data
				})
			);
	}

	findScheduleList(reqObj: any): Observable<any> {
		return this.http.post<any>(this.DOC_SCHEDULE_LIST, reqObj)
			.pipe(
				map((res: any) => {

					return res
				})
			);
	}


	getDoctorDataTableUrl(): any {
		// console.log(this.DOC_DT_GRID);
		return this.DOC_DT_GRID;
	}
	

	findShiftList(): Observable<any> {
		return this.http.post<any>(this.DOC_SHIFTS, {})
			.pipe(
				map((res: any) => {
					return res
				})
			);
	}


	createDoctorSchedule(reqObj: any): Observable<any> {
		return this.http.post<any>(this.DOC_SCHEDULE_CREATE, reqObj)
			.pipe(
				map((res: any) => {
					return res
				})
			);
	}



}
