import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ContactFormService {
  private dataTableUrl = `${environment.baseUrl}${environment.resourceApiUrl}/contact-us/data-table-grid`;

  getDataTableUrl(): string {
    return this.dataTableUrl;
  }
}
