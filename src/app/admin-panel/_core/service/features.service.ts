import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FeaturesService {
  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `features`;

  private FEATURES_GRID = `${this.BASE_URL}/${this.END_POINT}/feature-grid`;
  private FEATURES_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;
  private FEATURES_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  
  constructor(
    private http: HttpClient
  ) { }

  create(reqObj:any): Observable<any> {
    return this.http.post<any>(this.FEATURES_CREATE, reqObj)
    .pipe(
      map((res:any) => {
        return res
      })
      );
  }

  getFeatureGrid(reqObj: any): Observable<any> {
    return this.http.post<any>(this.FEATURES_GRID, reqObj)
    .pipe(
      map((res: any)=> {
        return res
      }) 
    );
  }

  getDataTableUrl(): any {
    return this.FEATURES_DT_GRID;
  };
};
