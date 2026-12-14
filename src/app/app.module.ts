import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LocationStrategy, PathLocationStrategy } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HTTP_INTERCEPTORS, HttpClient, HttpClientModule, provideHttpClient } from '@angular/common/http';
import { TokenInterceptorService } from './service/token-interceptor.service';
import { CustomizeCookieService } from './service/customize-cookie.service';
import { AuthService } from './service/auth.service';
import { RouterModule } from '@angular/router';
import { ToastrModule } from 'ngx-toastr';
import { BsModalService } from 'ngx-bootstrap/modal';

import { HttpLoaderFactory } from './translate-loader';


import { TranslateModule, TranslateLoader, TranslatePipe } from '@ngx-translate/core';
import { RecaptchaModule, RECAPTCHA_SETTINGS, RecaptchaSettings } from 'ng-recaptcha';
import { environment } from '../environments/environment';


@NgModule({
  declarations: [
    AppComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    ToastrModule.forRoot(),
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RecaptchaModule,

    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      }
    })
  ],
  providers: [
    BsModalService,
    AuthService,
    CustomizeCookieService,
    // provideHttpClient(withInterceptorsFromDi()),
    { provide: HTTP_INTERCEPTORS, useClass: TokenInterceptorService, multi: true },
    {
      //provide: LocationStrategy, useClass: HashLocationStrategy
      provide: LocationStrategy, useClass: PathLocationStrategy
    },
    { provide: RECAPTCHA_SETTINGS, useValue: { siteKey: environment.reCaptchaSiteKey } as RecaptchaSettings }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
