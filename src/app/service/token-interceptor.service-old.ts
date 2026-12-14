import { HttpEvent, HttpHandler, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, map, Observable, of } from 'rxjs';
import { AuthService } from './auth.service';
import { CustomizeCookieService } from './customize-cookie.service';

@Injectable({
  providedIn: 'root'
})
export class TokenInterceptorService {

  constructor(
    private cookie: CustomizeCookieService,
    private router: Router,
    private authService: AuthService
  ) { }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(this.addAuthHeader(req)).pipe(
      catchError((resp: any) => {
        const error: any = resp.error ? resp.error : null;
        // console.log("Request error:=>", error);
        throw new Error(JSON.stringify(error));
      })
    )
  }

  addAuthHeader(request: any) {
    //const lsValue: any = localStorage.getItem('tokenInfo');
    //const authStore = JSON.parse(lsValue);

    // var access_token =  this.cookie.get('accessToken');
    // const accessToken = access_token && access_token ? access_token : null;

    const tokenString = localStorage.getItem('tokenInfo');
    const accessToken = tokenString ? JSON.parse(tokenString) : null;

    if (!accessToken) {
      return request;
    }
    return request.clone({
      setHeaders: {
        // Authorization: `Bearer ${this.authService.getAccessToken()}`
        // Authorization: accessToken
        "x-access-token": accessToken
      }
    });
  }

  interCeptLogout() {
    // console.log('Logout :=> ');
    localStorage.removeItem("tokenInfo");
    // localStorage.removeItem(this.authLocalStorageToken);
    this.cookie.delete('accessToken');
    // localStorage.clear();
    this.router.navigate(['/login'])
    // this.router.navigate(['/auth/login'], {
    //   queryParams: {},
    // });

  //   return this.authService.logout()
  //   .pipe(map((data: any) => {
  //       console.log(data)
  //       localStorage.removeItem("menuInfoStore");
  //       // localStorage.removeItem(this.authLocalStorageToken);
  //       this.cookie.delete('access_token');
  //       localStorage.clear();
  //       this.router.navigate(['/auth/login'], {
  //         queryParams: {},
  //       });
  //     }),
  //       catchError((err) => {
  //         localStorage.clear();

  //         console.error('err', err);
  //         return of(undefined);
  //       })
  //     )
  }

}
