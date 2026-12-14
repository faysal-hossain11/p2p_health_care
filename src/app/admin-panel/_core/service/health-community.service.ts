import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class HealthCommunityService {
  private dataTableUrl = `${environment.baseUrl}${environment.resourceApiUrl}/health-community/data-table`;

  constructor(private http: HttpClient) { }

  getDataTable(query: {
    draw: number;
    start: number;
    length: number;
    startDate: string;
    endDate: string;
    searchValue: string;
    orderField: string;
    orderDirection: string;
  }, accessToken: string): Observable<any> {
    let params = new HttpParams()
      .set('draw', query.draw)
      .set('start', query.start)
      .set('length', query.length)
      .set('searchValue', query.searchValue)
      .set('orderField', query.orderField)
      .set('orderDirection', query.orderDirection);

    if (query.startDate) params = params.set('startDate', query.startDate);
    if (query.endDate) params = params.set('endDate', query.endDate);

    return this.http.get<any>(this.dataTableUrl, {
      params,
      headers: { 'x-access-token': accessToken }
    });
  }
}
