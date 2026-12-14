import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class JobApplicationsService {
  private baseUrl = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private dataTableUrl = `${this.baseUrl}/job-applications/data-table-grid`;
  private deleteUrl = `${this.baseUrl}/job-applications/delete`;

  constructor(private http: HttpClient) { }

  getDataTableUrl(): string {
    return this.dataTableUrl;
  }

  getResumeUrl(fileName: string): string {
    return `${this.baseUrl}/job-applications/${encodeURIComponent(fileName)}`;
  }

  delete(id: number) {
    return this.http.delete(`${this.deleteUrl}/${id}`);
  }
}
