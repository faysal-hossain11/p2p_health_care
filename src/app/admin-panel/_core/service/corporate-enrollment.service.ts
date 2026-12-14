import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CorporateEnrollmentService {
  private dataTableUrl = `${environment.baseUrl}${environment.resourceApiUrl}/corporate-enrollment/data-table-grid`;

  getDataTableUrl(): string {
    return this.dataTableUrl;
  }
}
