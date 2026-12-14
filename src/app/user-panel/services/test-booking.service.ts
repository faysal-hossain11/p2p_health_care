import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface DiagnosticItem {
  itemNo: number;
  itemName: string;
  itemTypeNo: number;
  itemTypeName: string;
  buName: string;
  buNo: number;
  salesPrice: number;
}

@Injectable({
  providedIn: 'root'
})
export class TestBookingService {
  constructor(private http: HttpClient) {}

  getTestTypeList(urls: any): Observable<any> {
    const port = urls[18]?.baseurl;
    const apiStartUrl = urls[18]?.apiStarturl;

    const fullurl = `${port}${apiStartUrl}`;

    return this.http
      .get(`${fullurl}`)
      .pipe(map((res: any) => res));
  }

  getDepartmentList(urls: any): Observable<any> {
    const port = urls[19]?.baseurl;
    const apiStartUrl = urls[19]?.apiStarturl;

    const fullurl = `${port}${apiStartUrl}`;

    return this.http
      .get(`${fullurl}`)
      .pipe(map((res: any) => res));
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
    const port = urls[3]?.baseurl;
    const apiStartUrl = urls[3]?.apiStarturl;

    const currentPage = Number.isFinite(pageNo) && pageNo > 0 ? pageNo : 1;

    const fullurl = `${port}${apiStartUrl}?pageNo=${currentPage}&showCount=${showCount}&search=${search}`;

    const params = [];

    if (itemTypeNo !== null && itemTypeNo !== undefined) {
      params.push(`itemTypeNo=${itemTypeNo}`);
    }

    if (buNo !== null && buNo !== undefined) {
      params.push(`buNo=${buNo}`);
    }

    return this.http
      .get(`${fullurl}${params.length ? `&${params.join('&')}` : ''}`)
      .pipe(map((res: any) => res));
  }

  createDiagnosticItemBooking(payload: any, urlObj: any): Observable<any> {
    const urls = Array.isArray(urlObj) ? urlObj : urlObj?.urls;
    const port = urls[29]?.baseurl;
    const apiStartUrl = urls[29]?.apiStarturl;

    const fullurl = `${port}${apiStartUrl}`;

    return this.http
      .post(`${fullurl}`, payload)
      .pipe(map((res: any) => res));
  }

  getRegisteredPatientList(search: string, urlObj: any): Observable<any> {
    const urls = Array.isArray(urlObj) ? urlObj : urlObj?.urls;
    const port = urls[30]?.baseurl;
    const apiStartUrl = urls[30]?.apiStarturl;

    const fullurl = `${port}${apiStartUrl}${encodeURIComponent(search)}`;

    return this.http
      .get(`${fullurl}`)
      .pipe(map((res: any) => res));
  }

  getPatientDetailsByHospitalNumber(hospitalNumber: string, urlObj: any): Observable<any> {
    return this.getRegisteredPatientList(hospitalNumber, urlObj);
  }

  getPaymodeList(urls: any): Observable<any> {
    const port = urls[22]?.baseurl;
    const apiStartUrl = urls[22]?.apiStarturl;

    const fullurl = `${port}${apiStartUrl}`;

    return this.http
      .get(`${fullurl}`)
      .pipe(map((res: any) => res));
  }
}