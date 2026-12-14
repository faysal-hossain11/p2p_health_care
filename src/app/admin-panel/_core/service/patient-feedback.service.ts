import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PatientFeedbackService {
  private dataTableUrl = `${environment.baseUrl}${environment.resourceApiUrl}/patient-feedback/data-table-grid`;

  getDataTableUrl(): string {
    return this.dataTableUrl;
  }
}
