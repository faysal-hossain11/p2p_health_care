import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class InternApplicationsService {
  private baseUrl = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private dataTableUrl = `${this.baseUrl}/intern-applications/data-table-grid`;
  private deleteUrl = `${this.baseUrl}/intern-applications/delete`;

  constructor(private http: HttpClient) { }

  getDataTableUrl(): string {
    return this.dataTableUrl;
  }

  getResumeUrl(fileName: string): string {
    return `${this.baseUrl}/intern-applications/${encodeURIComponent(fileName)}`;
  }

  findById(id: number) {
    return this.http.post(`${this.baseUrl}/intern-applications/find-by-id`, { id });
  }

  delete(id: number) {
    return this.http.delete(`${this.deleteUrl}/${id}`);
  }
}
