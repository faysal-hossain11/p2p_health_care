import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ItemsService {

  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT = `items`;

  private ITEM_CREATE = `${this.BASE_URL}/${this.END_POINT}/create`;
  private ITEM_UPDATE = `${this.BASE_URL}/${this.END_POINT}/update`;
  private ITEM_DELETE = `${this.BASE_URL}/${this.END_POINT}/delete`;
  private ITEM_DT_GRID = `${this.BASE_URL}/${this.END_POINT}/data-table-grid`;
  private ENUMS_END = `${this.BASE_URL}/${this.END_POINT}/enums`;
  private ITEM_GRID = `${this.BASE_URL}/${this.END_POINT}/item-grid`;
  private ITEM_BY_ID =  `${this.BASE_URL}/${this.END_POINT}/find-by-id`;


  constructor(
    private http: HttpClient
  ) { }

  create(reqObj: any): Observable<any> {
    return this.http.post<any>(this.ITEM_CREATE, reqObj)
    .pipe(
      map((res: any)=> {
        return res
      })
    );
  }

  update(reqObj: any, _id: number): Observable <any> {
    return this.http.put<any>(this.ITEM_UPDATE + '/' +_id, reqObj).pipe(
      map((res:any) => {
        return res
      })
    );
  }

  delete (_id: number): Observable<any> {
    return this.http.delete<any>(this.ITEM_DELETE + '/' + _id).pipe(
      map((res:any) => {
        return res
      })
    );
  }

  getDataTableUrl(): any {
    return this.ITEM_DT_GRID;
  };

  fetchEnums(): Observable<any> {
    return this.http.get<any>(this.ENUMS_END);
  }

  getItemGrid(reqObj: any) : Observable<any>{
    return this.http.post<any>(this.ITEM_GRID, reqObj)
    .pipe(
      map((res: any)=>{
        return res
      })
    );
  }

  getById(reqObj: any): Observable<any> {
    return this.http.post<any>(this.ITEM_BY_ID, reqObj)
    .pipe(
      map((res: any)=>{
        return res
      })
    );
  }


  
};

