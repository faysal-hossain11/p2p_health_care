import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

export interface GalleryListResponse {
  data?: {
    rows?: any[];
  };
  obj?: {
    data?: any[];
  };
  success?: boolean;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class GalleryService {
  private baseUrl = environment.baseUrl;
  private resourceApiUrl = environment.resourceApiUrl;

  // backend: routes/fapiGallary.js
  // mounted path pattern in ib-resource-server typically includes module name itself (fapiGallary)
  private endpoint = `${this.baseUrl}${this.resourceApiUrl}/fapi/gallery/gallery-list`;

  constructor(private http: HttpClient) {}

  getGalleryList(payload?: { limit?: number; skip?: number; doctorName?: string }): Observable<GalleryListResponse> {
    // backend: GET /fapiGallary/gallery-list (gallaryList)
    // This implementation assumes server responds with { data: { rows: [...] } }.
    // If backend requires body fields for filtering, we can switch to POST later.
    // console.log('[GalleryService] calling endpoint:', this.endpoint);

    return this.http.get<GalleryListResponse>(this.endpoint);
  }
}