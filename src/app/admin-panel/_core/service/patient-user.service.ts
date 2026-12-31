import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PatientUserService {
  private baseUrl = `${environment.baseUrl}${environment.resourceApiUrl}/patient-users`;

  constructor(private http: HttpClient) { }

  getListUrl(): string {
    return `${this.baseUrl}/list`;
  }

  getCount(): Observable<number> {
    return this.http.get<any>(`${this.baseUrl}/count`).pipe(map((res) => Number(res?.data?.count) || 0));
  }
}
