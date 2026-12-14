import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class BoardOfAdvisoryService {

  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private _boa_list_url = "assets/json/board-of-advisory.json";


  constructor(
    private http: HttpClient
  ) { }

  getBoa():Observable<any>{
    return this.http.get<any>(this._boa_list_url);
  }


}
