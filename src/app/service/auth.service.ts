import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, throwError, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { map, catchError } from 'rxjs/operators';
import { CustomizeCookieService } from './customize-cookie.service';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { environment } from '../../environments/environment';

@Injectable()
export class AuthService {
  private loggedIn: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private BASE_URL = environment.baseUrl;
  private API_URL = environment.authApiUrl;
  private END_POINT = '/auth-api/login';
  private AUTH_URL = `${this.BASE_URL}${this.API_URL}${this.END_POINT}`;
  private LOGOUT = `${this.BASE_URL}${this.API_URL}/auth-api/logout`;
  private USER_DETAILS = this.BASE_URL + this.API_URL + "/api/coreUser/user-details";
  private END_PINT2 = '/api/validate-password';
  private PASSWORD_URL = `${this.BASE_URL}${this.API_URL}${this.END_PINT2}`;

  public _isLoading = false
  private isLoading: BehaviorSubject<any> = new BehaviorSubject(false);
  private errorMgs: BehaviorSubject<any> = new BehaviorSubject(null);

  get isLoggedIn() {
    this.checkCredentials();
    return this.loggedIn.asObservable();
  }

  bsModalRef: BsModalRef | undefined;

  constructor(
    private router: Router,
    private httpClient: HttpClient,
    private cookie: CustomizeCookieService
  ) { }

  obtainAccessToken(user: any) {
    
    
    this._isLoading = true;
    this.isLoading.next(this._isLoading);

    const params: any = {
      userName: user.userName,
      password: user.password
    }

    this.httpClient.post<any>(this.AUTH_URL, params).pipe(
      map((res: any) => res))
      .subscribe(
        data => {
          // console.log('Obtain Token=< ', data);

          const errMsg = data.info.message;

          if (data.data) {
            this.saveToken(data.data);
            this.saveUserInfo(data.userInfo);
            this.errorMgs.next('');
            this._isLoading = false;
            this.isLoading.next(this._isLoading);
          } else {
            this.errorMgs.next(errMsg);
            this._isLoading = false;
            this.isLoading.next(this._isLoading);
          }
        },
        err => {
          this._isLoading = false;
          this.isLoading.next(this._isLoading);
          console.error('Credentials error ', err);
          var errorMessage = navigator.onLine ? err.error.error_description : 'Please check your internet connection or try again later';

          if (errorMessage === undefined) {
            errorMessage = 'Service not available, please contact with Administrator';
          }
          this.errorMgs.next(errorMessage);
        }
      );

  }

  loadingStatus(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  messStatus(): Observable<string> {
    return this.errorMgs.asObservable();
  }

  userDetils: any = {};
  localStorageObj: any = {}
  saveToken(token: any) {

    // console.log(token);
    const tokenInfo = {
      accessToken: token.accessToken,
      refreshToken: token.refreshToken
    }

    localStorage.setItem('tokenInfo', JSON.stringify(tokenInfo));

   // localStorage.setItem('userInfo', JSON.stringify(tokenInfo));


    // var date = new Date();
    // date.setTime(date.getTime()+(60*1000));
    // var expires = "; expires="+date.toUTCString();

    var expireDate = 30;
    

   // this.cookie.setWithExpiryInSeconds("accessToken", token.accessToken, expireDate);

    this.cookie.setWithExpiryInHours("accessToken", token.accessToken, expireDate);
    
    this.cookie.setWithExpiryInHours("refreshToken", token.refreshToken, 160);
    this.loggedIn.next(true);

    // this.setUserInformation();
    // this.router.navigate(['/']);
    this.router.navigate(['/dashboard/dashboard-layout']);
  }

  
  saveUserInfo(userInfo: any) {

    localStorage.setItem('userInfo', JSON.stringify(userInfo));

    // this.cookie.setWithExpiryInSeconds("access_token", token.access_token, expireDate);
  //  this.cookie.setWithExpiryInMiliseconds('userInfo', JSON.stringify(userInfo));


  }

  setUserInformation(): void {
    this.httpClient.get<any>(`${this.USER_DETAILS}`, <any>{}).subscribe(
      res => {
        this.userDetils = res;
        // console.log(this.userDetils);
        let _userInfo = this.userDetils.obj;
        let companyList = _userInfo.companyList
        Object.keys(companyList).forEach((key, value, array) => {
          if (companyList[key].companyId == _userInfo.defaultCompanyId) {
            _userInfo.companyAddress1 = companyList[key].compnayAddress1
            _userInfo.companyAddress2 = companyList[key].compnayAddress2
          }
        })
        if (this.userDetils.obj != null) {

          this.userDetils.obj.pageRoutingFlag = 1;
          localStorage.setItem('userInfo', JSON.stringify(this.userDetils.obj));

          if (this.userDetils.obj.pwdChangeRequired && this.userDetils.obj.pwdChangeRequired == 1) {
            this.router.navigate(['/first-login-pwd-change']);
          } else {

            if (this.userDetils.obj.userDefaultPageLink) {
              this.router.navigate([this.userDetils.obj.userDefaultPageLink]);
            } else {
              this.router.navigate(['/dashboard/dashboard-layout']);
            }

          }

        } else {
          localStorage.setItem('userInfo', JSON.stringify(null));
          this.router.navigate(['/']);
          //this.router.navigate(['/dashboard/dashboard-layout']);
        }
      },
      err => {
        localStorage.setItem('userInfo', JSON.stringify(null));
        this.router.navigate(['/']);
        //this.router.navigate(['/dashboard/dashboard-layout']);
        // console.log("Error : ", err)
      })
  }

  getResource(resourceUrl: any): Observable<any> {

    const headers = {
      'Authorization': 'Bearer ' + this.cookie.get('access_token'),
      'Content-type': 'application/x-www-form-urlencoded; charset=utf-8'
    }

    return this.httpClient.get<any>(resourceUrl, { headers }).pipe(
      map((res: Response) => res),
      catchError((error: any) => { return throwError(error) })
    )
  }

  getAccessToken(): any {
    return this.cookie.get('accessToken');
  }

  getLoggedUserInfo(): any {
    let accessToken = this.getAccessToken();
    if(accessToken){
      let userInfo: any = localStorage.getItem('userInfo');
      return JSON.parse(userInfo);
    } else{
      return null;
    }
   
  }

  refreshAccessToken(): Observable<any> {
    // console.log("Need Check.");
    const currentToken = this.obtainNewAccessToken();

    return of(this.obtainNewAccessToken()).pipe();
  }

  checkCredentials() {
    let tokenInfo: any = null;
    try {
      tokenInfo = JSON.parse(localStorage.getItem('tokenInfo') || 'null');
    } catch (error) {
      console.error('Unable to read stored authentication token', error);
    }

    const hasValidSession = !!tokenInfo?.accessToken && !!this.cookie.get('accessToken');
    this.loggedIn.next(hasValidSession);

    // if (!this.cookie.get('accessToken')) {
    //   this.loggedIn.next(false);
    // } else {
    //   this.loggedIn.next(true);
    // }
  }


  obtainNewAccessToken(): Observable<any> {
    return new Observable;
  }

  // checkCredentials() {
  //     console.log("Check Credentials",this.cookieService.check('access_token'))
  //     if (!this.cookieService.check('access_token')) {
  //         this.loggedIn.next(false);
  //     } else {
  //         console.log("Check Credentials", this.cookieService.get('access_token'));
  //         this.loggedIn.next(true);
  //     }
  // }

  deleteToken(): Observable<any> {

    let tokenInf: any = localStorage.getItem('tokenInfo');
    const tokenInfo = JSON.parse(tokenInf);
    const accessToken = tokenInfo && tokenInfo.accessToken ? tokenInfo.accessToken : null

    const headers = {
      "x-access-token": accessToken
    }
    return this.httpClient.delete<any>(this.LOGOUT, { headers }).pipe(
      map((res: Response) => res),
      catchError((error: any) => { return throwError(error) })
    )
  }

  logout() {
    this.deleteToken().subscribe(
      res => {
        // console.log("Delete token response ", res);
        if (res.success) {
          this.clearLoginAccessAndCookies();

          this.router.navigate(['/admin-login']);
          // console.log("Revoke Occurred In Delete token ", res);
        } else {
          
          this.clearLoginAccessAndCookies();

          this.router.navigate(['/admin-login']);
          // console.log("Error Occurred In Delete token ", res);
        }
      },
      err => {
        this.clearLoginAccessAndCookies();
        
        this.router.navigate(['/admin-login']);
        // console.log("Error Occurred In Delete token ", err);

      }
    )
  }

  clearLoginAccessAndCookies() {

    this.cookie.delete('accessToken');
    this.cookie.delete('refreshToken');
    // localStorage.clear();
    localStorage.removeItem('tokenInfo');
    localStorage.removeItem('userInfo');
    this.loggedIn.next(false);

  }

  handleExpiredSession(): void {
    const hasSession = !!this.cookie.get('accessToken') || !!localStorage.getItem('tokenInfo');
    if (!hasSession) return;

    this.clearLoginAccessAndCookies();
    if (this.router.url !== '/admin-login') {
      this.router.navigate(['/admin-login']);
    }

  }

  validatePassword(data: any): Observable<any> {
    return this.httpClient.post<any>(this.PASSWORD_URL, data).pipe(
      map((data: any) => data
      ));
  }
}