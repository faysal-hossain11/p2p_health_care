import { inject, Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
  HttpResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { CustomizeCookieService } from './customize-cookie.service';
import { AuthService } from './auth.service';

@Injectable()
export class TokenInterceptorService {

  private authService = inject(AuthService);
  private cookie = inject(CustomizeCookieService);

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    // Patient-portal calls carry their own token (x-patient-token, see PatientAuthService).
    // Never attach the admin token to them, and never treat their 401s as an admin logout.
    if (req.url.includes('/fapi/patient/')) {
      return next.handle(req);
    }

    const cookieToken = this.cookie.get('accessToken');

    if (cookieToken) {
      return next.handle(this.addAuthHeader(req, cookieToken)).pipe(
        tap(event => {
          if (event instanceof HttpResponse && this.isInvalidSession(event.body)) {
            this.authService.handleExpiredSession();
          }
        }),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 401 || this.isInvalidSession(error.error)) {
            this.authService.handleExpiredSession();
          }
          return throwError(() => error);
        })
      );
    }

    this.authService.handleExpiredSession();
    return next.handle(req);
  }

  private isInvalidSession(response: any): boolean {
    let body = response;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        return /invalid (?:access token|session)/i.test(body);
      }
    }

    const messages = [
      body?.info?.message,
      body?.error?.message,
      body?.message
    ];

    return messages.some(message =>
      typeof message === 'string' && /invalid (?:access token|session)/i.test(message)
    );
  }

  private addAuthHeader(request: HttpRequest<any>, token: string): HttpRequest<any> {
    return request.clone({
      setHeaders: {
        'x-access-token': token
      }
    });
  }

}
