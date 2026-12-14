import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrganizationService {
  private readonly baseUrl = `${environment.baseUrl}${environment.resourceApiUrl}/organization`;

  constructor(private http: HttpClient) { }

  getOrganization(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/management`);
  }

  createSection(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/sections`, payload);
  }

  updateSection(id: number, payload: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/sections/${id}`, payload);
  }

  deleteSection(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/sections/${id}`);
  }

  createGroup(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/groups`, payload);
  }

  updateGroup(id: number, payload: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/groups/${id}`, payload);
  }

  deleteGroup(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/groups/${id}`);
  }

  createMember(payload: FormData): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/members`, payload);
  }

  updateMember(id: number, payload: FormData): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/members/${id}`, payload);
  }

  deleteMember(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/members/${id}`);
  }
}
