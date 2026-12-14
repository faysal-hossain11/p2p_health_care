import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class NavigationService {

  assetBaseUrl:string = environment.assetBaseUrl;


  constructor(
    private httpClient: HttpClient,
  ) { }

  private urlsCache$!: Observable<any>;

  getUrlFromJson(): Observable<any> {
    if (!this.urlsCache$) {
      this.urlsCache$ = this.httpClient.get<any>(this.assetBaseUrl + 'assets/json/urls.json').pipe(
        shareReplay(1)
      );
    }

    return this.urlsCache$;
  }
}

