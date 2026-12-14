import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { specialistsListModel } from '../models/specialists-list.model';

import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SpecialistListService {
  assetBaseUrl: string = environment.assetBaseUrl;

  BaseURL: any;
  urls: any;
  json_comNo: any;
  json_ogNo: any;
  apiStarturl: any;
  href: any;

  // 'http://192.168.0.12:9090/online-appointment-api/fapi/appointment/online-doctor-list'

  // private END_POINT = `${environment.baseUrl}${environment.onlineAppointmentApiUrl}/appointment`;
  private END_POINT = `${environment.assetBaseUrl}${environment.onlineAppointmentApiUrl}/appointment`;
  private DOCTOR_LIST_API_URL = `${environment.doctorListApiUrl}/appointment`;
  private _docListUrl = this.assetBaseUrl + 'assets/json/specialists.json';
  private _ONLINE_DOCTOR_List = '/online-doctor-list';
  private _ONLINE_DOC_List = this.assetBaseUrl + 'assets/json/urls.json';

  constructor(private http: HttpClient) { }

  getDoctorsList(): Observable<any[]> {
    return this.http.get<specialistsListModel[]>(this._docListUrl);
  }

  getDoctorsListbyParam(link: any) {
    return this.http.get(link).pipe(map((data: any) => data));
  }

  // this API only honours the filter keys below (doctorName/specializationNo/buNo),
  // any other query key (ex: search) is silently ignored by the server.
  getDoctorListByFilter(
    showCount: number,
    urlObj: any,
    specializationNo?: number | string | null,
    buNo?: number | string | null,
  ): Observable<any> {
    const urls = Array.isArray(urlObj) ? urlObj : urlObj?.urls;
    const urlConfig = urls?.[7];

    if (!urlConfig?.baseurl || !urlConfig?.apiStarturl) {
      return throwError(() => new Error('Doctors list API URL is missing from urls.json'));
    }

    const count = Number.isFinite(showCount) && showCount > 0 ? showCount : 10;

    let params = new HttpParams()
      .set('page_no', 1)
      .set('show_count', count);

    if (specializationNo !== null && specializationNo !== undefined && specializationNo !== '') {
      params = params.set('specializationNo', specializationNo);
    }

    if (buNo !== null && buNo !== undefined && buNo !== '') {
      params = params.set('buNo', buNo);
    }

    const fullurl = `${urlConfig.baseurl}${urlConfig.apiStarturl}?${params.toString()}`;

    return this.http.get<any>(fullurl);
  }

  getDiagnosticItemsByLength(
    pageNo: number,
    showCount: number,
    search: string = '',
    urlObj: any,
    itemTypeNo: number | null = null,
    buNo: number | null = null,
  ): Observable<any> {
    const urls = Array.isArray(urlObj) ? urlObj : urlObj?.urls;
    const diagnosticUrl = urls?.find(
      (url: any) =>
        url?.title === 'Item Booking List API' ||
        url?.apiStarturl?.includes('diagnostic-item-booking/gridList'),
    );
    const port = diagnosticUrl?.baseurl;
    const apiStartUrl = diagnosticUrl?.apiStarturl;
    const currentPage = Number.isFinite(pageNo) && pageNo > 0 ? pageNo : 1;

    if (!port || !apiStartUrl) {
      console.error('Diagnostic item booking API URL is missing from urls.json', urlObj);
      return throwError(() => new Error('Diagnostic item booking API URL is missing'));
    }

    let params = new HttpParams()
      .set('pageNo', currentPage)
      .set('showCount', showCount)
      .set('search', search);

    if (itemTypeNo !== null && itemTypeNo !== undefined) {
      params = params.set('itemTypeNo', itemTypeNo);
    }

    if (buNo !== null && buNo !== undefined) {
      params = params.set('buNo', buNo);
    }

    const fullurl = `${port}${apiStartUrl}?${params.toString()}`;

    return this.http.get<any>(fullurl);
  }

  createDiagnosticItemBooking(payload: any, urlObj: any): Observable<any> {
    const urls = Array.isArray(urlObj) ? urlObj : urlObj?.urls;
    const bookingUrl = urls?.find(
      (url: any) =>
        url?.title === 'Item Booking' ||
        url?.apiStarturl?.includes('diagnostic-item-booking/create-booking'),
    );
    const port = bookingUrl?.baseurl;
    const apiStartUrl = bookingUrl?.apiStarturl;

    if (!port || !apiStartUrl) {
      return throwError(() => new Error('Item booking create API URL is missing'));
    }

    return this.http.post<any>(`${port}${apiStartUrl}`, payload);
  }

  getRegisteredPatientList(search: string, urlObj: any): Observable<any> {
    const urls = Array.isArray(urlObj) ? urlObj : urlObj?.urls;
    const fallbackConfig = {
      baseurl: 'http://192.168.0.180:9091',
      apiStarturl: '/medicare/medicare/diagnostic-item-booking/registeredPatient?search=',
    };
    const urlConfig = urls?.find((url: any) =>
      url?.title === 'Register Patient List API' || url?.apiStarturl?.includes('diagnostic-item-booking/registeredPatient'),
    ) || fallbackConfig;

    const baseurl = urlConfig?.baseurl || fallbackConfig.baseurl;
    const apiStarturl = urlConfig?.apiStarturl || fallbackConfig.apiStarturl;

    return this.http.get<any>(`${baseurl}${apiStarturl}${encodeURIComponent(search)}`);
  }

  getPatientDetailsByHospitalNumber(hospitalNumber: string, urlObj: any): Observable<any> {
    return this.getRegisteredPatientList(hospitalNumber, urlObj);
  }

  getTestTypeList(urls: any): Observable<any> {
    const urlList = Array.isArray(urls) ? urls : urls?.urls;
    const urlConfig = urlList?.[18];

    if (!urlConfig) {
      return throwError(() => new Error('Test type API URL is missing'));
    }

    const fullurl = `${urlConfig.baseurl}${urlConfig.apiStarturl}`;

    return this.http.get<any>(fullurl);
  }

  getDepartmentList(urls: any): Observable<any> {
    const urlList = Array.isArray(urls) ? urls : urls?.urls;
    const urlConfig = urlList?.[19];

    if (!urlConfig) {
      return throwError(() => new Error('Department API URL is missing'));
    }

    const fullurl = `${urlConfig.baseurl}${urlConfig.apiStarturl}`;

    return this.http.get<any>(fullurl);
  }

  // getDoctorSchedules(doctorNos: string, urls: any): Observable<any> {

  //   const DOC_SCHEDULE_LIST = urls[8]?.href;

  //   // const requestObj = {
  //   //   doctorNos: doctorNos,
  //   //   // scheduleDate: currentDate
  //   // };

  //   return this.http.get(`${DOC_SCHEDULE_LIST}?doctorNos=${doctorNos}`)
  //     .pipe(
  //       map((res: any) => {
  //         return res;
  //       })
  //     )
  // }

  getDoctorSchedules(doctorNos: string, urls: any): Observable<any> {
    const DOC_SCHEDULE_LIST = urls[8]?.href;

    return this.http
      .get(`${DOC_SCHEDULE_LIST}${doctorNos}`)
      .pipe(map((res: any) => res));
  }

  // getPatientTypeList(doctorNo: string, urls: any): Observable<any> {
  //   const DOC_PATIENT_TYPE_LIST = urls[15]?.href;

  //   // if (DOC_PATIENT_TYPE_LIST && doctorNo) {
  //     const fullUrl = DOC_PATIENT_TYPE_LIST + doctorNo;
  //     console.log('full url',fullUrl);
  //     return this.http.get(fullUrl).pipe(map((res: any) => res));

  //   // }
  // }

  getPatientTypeList(doctorNo: string, urls: any): Observable<any> {
    const port = urls[15]?.baseurl;
    const apiStartUrl = urls[15]?.apiStarturl;

    const fullurl = `${port}${apiStartUrl}${doctorNo}`;

    return this.http.get<any>(fullurl);
  }

  getConsultationList(doctorNo: string, patTypeNo: string | number, urls: any): Observable<any> {
    const port = urls[16]?.baseurl;
    const apiStartUrl = urls[16]?.apiStarturl;

    const fullurl = `${port}${apiStartUrl}${doctorNo}&patTypeNo=${patTypeNo}&shift=1`;

    return this.http.get<any>(fullurl);
  }

  getSlotList(doctorNo: string, appointDate: string, urls: any): Observable<any> {
    const port = urls[17]?.baseurl;
    const apiStartUrl = urls[17]?.apiStarturl;

    const fullurl = `${port}${apiStartUrl}${doctorNo}&appointDate=${appointDate}`;

    return this.http.get<any>(fullurl);
  }

  getConsultationFee(doctorNo: string, patTypeNo: string | number, conTypeNo: string | number, urls: any): Observable<any> {
    const port = urls[20]?.baseurl;
    const apiStartUrl = urls[20]?.apiStarturl;

    const fullurl = `${port}${apiStartUrl}${doctorNo}&patTypeNo=${patTypeNo}&conTypeNo=${conTypeNo}`;

    return this.http.get<any>(fullurl);
  }

  getPaymodeList(urls: any): Observable<any> {
    const urlList = Array.isArray(urls) ? urls : urls?.urls;
    const urlConfig = urlList?.find(
      (url: any) =>
        url?.title === 'Online Paymode List' ||
        url?.apiStarturl?.includes('online-paymode-list'),
    ) || urlList?.[22];

    if (!urlConfig) {
      return throwError(() => new Error('Paymode API URL is missing'));
    }

    const fullurl = `${urlConfig.baseurl}${urlConfig.apiStarturl}`;

    return this.http.get<any>(fullurl);
  }

  checkSlotStatus(slotNo: string | number, urls: any): Observable<any> {
    const urlList = Array.isArray(urls) ? urls : urls?.urls;
    const urlConfig = urlList?.[24];

    if (!urlConfig) {
      return throwError(() => new Error('Check Slot Status API URL is missing'));
    }

    const fullurl = `${urlConfig.baseurl}${urlConfig.apiStarturl}${slotNo}`;

    return this.http.get<any>(fullurl);
  }

  checkOnlineSlotAviablelity(
    doctorNo: string | number,
    shiftNo: string | number,
    companyNo: string | number,
    slotDate: string,
    urls: any,
  ): Observable<any> {
    const urlList = Array.isArray(urls) ? urls : urls?.urls;
    const urlConfig = urlList?.[23];

    if (!urlConfig) {
      return throwError(() => new Error('Check Online Slot Availability API URL is missing'));
    }

    const fullurl =
      `${urlConfig.baseurl}${urlConfig.apiStarturl}${doctorNo}` + `&shiftNo=${shiftNo}&companyNo=${companyNo}&slotDate=${slotDate}`;

    return this.http.get<any>(fullurl);
  }

  bookAppointment(payload: any, urls: any): Observable<any> {
    const urlList = Array.isArray(urls) ? urls : urls?.urls;
    const urlConfig = urlList?.[26];

    if (!urlConfig) {
      return throwError(() => new Error('Book Appointment API URL is missing'));
    }

    const fullurl = `${urlConfig.baseurl}${urlConfig.apiStarturl}`;

    return this.http.post<any>(fullurl, payload);
  }

  getGatewayUrl(urls: any): Observable<any> {
    const urlList = Array.isArray(urls) ? urls : urls?.urls;
    const urlConfig = urlList?.[25];

    const fullurl = urlConfig?.apiStarturl
      ? `${urlConfig.baseurl}${urlConfig.apiStarturl}`
      : '';

    if (!fullurl) {
      return throwError(() => new Error('Gateway API URL is not configured'));
    }

    return this.http.get<any>(fullurl);
  }

  getDaysList(urls: any): Observable<any> {
    const urlList = Array.isArray(urls) ? urls : urls?.urls;
    const urlConfig = urlList?.[27];

    if (!urlConfig) {
      return throwError(() => new Error('Days API URL is missing'));
    }

    const fullurl = `${urlConfig.baseurl}${urlConfig.apiStarturl}`;

    return this.http.get<any>(fullurl);
  }


  
  // urls.json ships the query key inside apiStarturl (ex: ".../phoneSearch?phoneNo="),
  // so the key/value pairs are split out and rebuilt as real query params.
  private buildApiUrl(urlConfig: any, params: { [key: string]: string }): string {
    const [path, query] = String(urlConfig.apiStarturl).split('?');

    let httpParams = new HttpParams();

    if (query) {
      query.split('&').forEach((pair: string) => {
        const [key, value] = pair.split('=');

        if (key) {
          httpParams = httpParams.set(key, value ?? '');
        }
      });
    }

    Object.keys(params).forEach((key) => {
      httpParams = httpParams.set(key, params[key]);
    });

    return `${urlConfig.baseurl}${path}?${httpParams.toString()}`;
  }

  getReportPatientListByPhone(phoneNo: string, urlObj: any): Observable<any> {
    const urls = Array.isArray(urlObj) ? urlObj : urlObj?.urls;
    const urlConfig =
      urls?.find(
        (url: any) =>
          url?.title === 'Download Report Phone Search' || url?.apiStarturl?.includes('phoneSearch'),
      ) || urls?.[32];

    if (!urlConfig?.baseurl || !urlConfig?.apiStarturl) {
      return throwError(() => new Error('Report phone search API URL is missing from urls.json'));
    }

    return this.http.get<any>(this.buildApiUrl(urlConfig, { phoneNo }));
  }

  sendPatientOtp(phoneNo: string, hospitalNumber: string, urlObj: any): Observable<any> {
    const urlConfig = this.findOtpConfig(urlObj, 'OTP Sent API', 'otpSent');
    if (!urlConfig) {
      return throwError(() => new Error('OTP sent API URL is missing from urls.json'));
    }

    return this.http.get<any>(this.buildApiUrl(urlConfig, { phoneNo, hospitalNumber }));
  }

  verifyPatientOtp(otpCode: string, urlObj: any): Observable<any> {
    const urlConfig = this.findOtpConfig(urlObj, 'OTP Verify API', 'otpVerify');
    if (!urlConfig) {
      return throwError(() => new Error('OTP verify API URL is missing from urls.json'));
    }

    return this.http.get<any>(this.buildApiUrl(urlConfig, { otpCode }));
  }

  private findOtpConfig(urlObj: any, title: string, endpoint: string): any {
    const urls = Array.isArray(urlObj) ? urlObj : urlObj?.urls;
    const urlConfig = urls?.find((url: any) =>
      url?.title === title || url?.apiStarturl?.includes(`/${endpoint}?`),
    );

    if (!urlConfig?.baseurl || !urlConfig?.apiStarturl || !this.hasUsablePath(urlConfig.apiStarturl)) {
      return null;
    }

    return urlConfig;
  }

  getReportListByHospitalNumber(hospitalNumber: string, urlObj: any): Observable<any> {
    const urls = Array.isArray(urlObj) ? urlObj : urlObj?.urls;
    const urlConfig =
      urls?.find(
        (url: any) =>
          url?.title === 'Download Report Hospital Number Search' ||
          url?.apiStarturl?.includes('reportShow'),
      ) || urls?.[31];

    if (!urlConfig?.baseurl || !urlConfig?.apiStarturl) {
      return throwError(() => new Error('Report show API URL is missing from urls.json'));
    }

    return this.http.get<any>(this.buildApiUrl(urlConfig, { hospitalNumber }));
  }

  // ids 34/35 store the path without a leading slash, so join defensively.
  private joinApiUrl(urlConfig: any): string {
    return `${String(urlConfig.baseurl).replace(/\/+$/, '')}/${String(urlConfig.apiStarturl).replace(/^\/+/, '')}`;
  }

  // A path counts as usable only if it carries more than the '?' separator, so an
  // empty or whitespace-only apiStarturl is treated as missing.
  private hasUsablePath(apiStartUrl: any): boolean {
    if (typeof apiStartUrl !== 'string' || !apiStartUrl.trim()) {
      return false;
    }
    return apiStartUrl.split('?')[0].trim().length > 0;
  }

  // The positional fallback is only honoured when that slot actually holds this
  // kind of report, otherwise a trimmed or reordered array would resolve to an
  // unrelated config and call the wrong endpoint.
  private findReportConfig(urls: any, kind: 'pathology' | 'radiology'): any {
    if (!Array.isArray(urls)) {
      return null;
    }

    const matches = (url: any) =>
      kind === 'pathology'
        ? url?.title === 'Download Report Pathology' || url?.apiStarturl?.includes('reports/pathology')
        : url?.title === 'Download Report Radiology' ||
          url?.apiStarturl?.includes('reports/radiology') ||
          url?.apiStarturl?.includes('reports/radilogy');

    const found = urls.find(matches);
    if (found) {
      return found;
    }

    const positional = urls[kind === 'pathology' ? 33 : 34];
    return matches(positional) ? positional : null;
  }

  // Pathology returns { success, data: <base64 PDF> }.
  getPathologyReport(
    testTempNo: string | number | null | undefined,
    stampNo: string | number | null | undefined,
    urlObj: any,
  ): Observable<any> {
    const urls = Array.isArray(urlObj) ? urlObj : urlObj?.urls;
    const urlConfig = this.findReportConfig(urls, 'pathology');

    if (!urlConfig?.baseurl || !this.hasUsablePath(urlConfig?.apiStarturl)) {
      return throwError(() => new Error('Pathology report API URL is missing from urls.json'));
    }

    if (testTempNo === null || testTempNo === undefined || testTempNo === '') {
      return throwError(() => new Error('testTempNo is required for a pathology report'));
    }

    if (stampNo === null || stampNo === undefined || stampNo === '') {
      return throwError(() => new Error('stampNo is required for a pathology report'));
    }

    const params = new HttpParams()
      .set('testTempNo', String(testTempNo))
      .set('stampNo', String(stampNo));

    return this.http.get<any>(`${this.joinApiUrl(urlConfig)}${params.toString()}`);
  }

  // Radiology returns { report_url: "https://..." }.
  getRadiologyReport(accessionId: string | number | null | undefined, urlObj: any): Observable<any> {
    const urls = Array.isArray(urlObj) ? urlObj : urlObj?.urls;
    const urlConfig = this.findReportConfig(urls, 'radiology');

    if (!urlConfig?.baseurl || !this.hasUsablePath(urlConfig?.apiStarturl)) {
      return throwError(() => new Error('Radiology report API URL is missing from urls.json'));
    }

    if (accessionId === null || accessionId === undefined || accessionId === '') {
      return throwError(() => new Error('accessionId is required for a radiology report'));
    }

    // apiStarturl already ends with "accessionId=", so the value is appended raw.
    return this.http.get<any>(`${this.joinApiUrl(urlConfig)}${encodeURIComponent(String(accessionId))}`);
  }

}
