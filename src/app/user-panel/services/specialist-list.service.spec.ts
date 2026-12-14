import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HttpErrorResponse } from '@angular/common/http';

import { SpecialistListService } from './specialist-list.service';

const URLS: any[] = [
  {
    id: 34,
    title: 'Download Report Pathology',
    baseurl: 'http://192.168.0.180:9091',
    apiStarturl: '/medicare/medicare/reports/pathology?'
  },
  {
    id: 35,
    title: 'Download Report Radiology',
    baseurl: 'http://192.168.0.180:9091',
    apiStarturl: '/medicare/medicare/reports/radiology?accessionId='
  },
  {
    id: 36,
    title: 'OTP Sent API',
    baseurl: 'https://otp.example',
    apiStarturl: '/medicare/medicare/online-appointment-api/otpSent?phoneNo=00000000000&hospitalNumber=H0'
  },
  {
    id: 37,
    title: 'OTP Verify API',
    baseurl: 'https://otp.example',
    apiStarturl: '/medicare/medicare/online-appointment-api/otpVerify?otpCode='
  }
];

describe('SpecialistListService - report download APIs', () => {
  let service: SpecialistListService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });

    service = TestBed.inject(SpecialistListService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('patient OTP APIs', () => {
    it('overrides configured sample values with the requested phone and hospital numbers', () => {
      service.sendPatientOtp('01712345678', 'H12610017181', URLS).subscribe();

      const req = httpMock.expectOne(
        'https://otp.example/medicare/medicare/online-appointment-api/otpSent?phoneNo=01712345678&hospitalNumber=H12610017181'
      );
      expect(req.request.method).toBe('GET');
      req.flush({ success: true });
    });

    it('builds the OTP verify URL from its dynamic config entry', () => {
      service.verifyPatientOtp('765686', URLS).subscribe();

      const req = httpMock.expectOne(
        'https://otp.example/medicare/medicare/online-appointment-api/otpVerify?otpCode=765686'
      );
      expect(req.request.method).toBe('GET');
      req.flush({ success: true });
    });
  });

  describe('getPathologyReport', () => {
    it('builds the pathology url with testTempNo and stampNo', () => {
      service.getPathologyReport(1003, 1260000576249, URLS).subscribe();

      const req = httpMock.expectOne(
        'http://192.168.0.180:9091/medicare/medicare/reports/pathology?testTempNo=1003&stampNo=1260000576249'
      );
      expect(req.request.method).toBe('GET');
      req.flush({ success: true, data: 'JVBERi0=' });
    });

    it('joins the url without doubling the slash when apiStarturl has no leading slash', () => {
      const noSlash = [{ ...URLS[0], apiStarturl: 'medicare/medicare/reports/pathology?' }];

      service.getPathologyReport(1003, 1260000576249, noSlash).subscribe();

      const req = httpMock.expectOne(
        'http://192.168.0.180:9091/medicare/medicare/reports/pathology?testTempNo=1003&stampNo=1260000576249'
      );
      expect(req.request.urlWithParams).toContain('192.168.0.180:9091/medicare');
      expect(req.request.urlWithParams).not.toContain('9091medicare');
      req.flush({ success: true, data: 'JVBERi0=' });
    });

    it('strips a trailing slash from baseurl', () => {
      const trailingSlash = [{ ...URLS[0], baseurl: 'http://192.168.0.180:9091/' }];

      service.getPathologyReport(1003, 1260000576249, trailingSlash).subscribe();

      const req = httpMock.expectOne(
        'http://192.168.0.180:9091/medicare/medicare/reports/pathology?testTempNo=1003&stampNo=1260000576249'
      );
      expect(req.request.urlWithParams).not.toContain('9091//medicare');
      req.flush({ success: true, data: 'JVBERi0=' });
    });

    it('url encodes the identifiers so a stray & cannot inject params', () => {
      service.getPathologyReport('10 03&x=1', '12/34', URLS).subscribe();

      const req = httpMock.expectOne(
        r => r.url.startsWith('http://192.168.0.180:9091/medicare/medicare/reports/pathology?')
      );
      // The & is percent encoded, so it cannot start a new query parameter.
      // HttpParams leaves = and / literal, which are legal inside a query value.
      expect(req.request.urlWithParams).toContain('testTempNo=10%2003%26x=1');
      expect(req.request.urlWithParams).toContain('stampNo=12/34');
      expect(req.request.urlWithParams.split('&').length).toBe(2);
      req.flush({ success: true, data: 'JVBERi0=' });
    });

    it('errors when testTempNo is missing', () => {
      let error: any = null;
      service.getPathologyReport(null, 1260000576249, URLS).subscribe({ error: (e: any) => (error = e) });

      expect(error).toBeTruthy();
      expect(error.message).toContain('testTempNo');
    });

    it('errors when stampNo is missing', () => {
      let error: any = null;
      service.getPathologyReport(1003, undefined, URLS).subscribe({ error: (e: any) => (error = e) });

      expect(error).toBeTruthy();
      expect(error.message).toContain('stampNo');
    });

    it('errors when apiStarturl is an empty string', () => {
      let error: any = null;
      const broken = [{ ...URLS[0], apiStarturl: '' }];
      service.getPathologyReport(1003, 1260000576249, broken).subscribe({ error: (e: any) => (error = e) });

      expect(error).toBeTruthy();
      expect(error.message).toContain('Pathology report API URL is missing');
    });

    it('errors when apiStarturl is only the ? separator', () => {
      let error: any = null;
      const broken = [{ ...URLS[0], apiStarturl: '?' }];
      service.getPathologyReport(1003, 1260000576249, broken).subscribe({ error: (e: any) => (error = e) });

      expect(error).toBeTruthy();
    });

    it('does not fall back to an unrelated entry when pathology is removed', () => {
      const full: any[] = [];
      for (let i = 0; i < 33; i++) {
        full.push({ id: i, title: `Filler ${i}`, apiStarturl: `/medicare/filler/${i}?` });
      }
      full.push({ id: 33, title: 'Download Report Phone Search', baseurl: 'http://192.168.0.180:9091', apiStarturl: '/medicare/medicare/online-appointment-api/phoneSearch?phoneNo=' });
      full.push(URLS[1]);

      let error: any = null;
      service.getPathologyReport(1003, 1260000576249, full).subscribe({ error: (e: any) => (error = e) });

      // Index 33 holds the phone search api, which must not be called.
      expect(error).toBeTruthy();
      expect(error.message).toContain('Pathology report API URL is missing');
    });

    it('errors when the pathology config is absent from urls.json', () => {
      let error: any = null;
      service.getPathologyReport(1003, 1260000576249, []).subscribe({ error: (e: any) => (error = e) });

      expect(error).toBeTruthy();
      expect(error.message).toContain('Pathology report API URL is missing');
    });

    it('surfaces a 404 from the server as an error', () => {
      let error: any = null;
      service.getPathologyReport(1003, 1260000576249, URLS).subscribe({ error: (e: any) => (error = e) });

      httpMock
        .expectOne(
          'http://192.168.0.180:9091/medicare/medicare/reports/pathology?testTempNo=1003&stampNo=1260000576249'
        )
        .flush({ success: false, error: { code: '404', message: 'Report not found.' } }, {
          status: 404,
          statusText: 'Not Found'
        });

      expect(error).toBeInstanceOf(HttpErrorResponse);
    });
  });

  describe('getRadiologyReport', () => {
    it('builds the radiology url with accessionId', () => {
      service.getRadiologyReport(1003, URLS).subscribe();

      const req = httpMock.expectOne(
        'http://192.168.0.180:9091/medicare/medicare/reports/radiology?accessionId=1003'
      );
      expect(req.request.method).toBe('GET');
      req.flush({ report_url: 'https://example.com/report' });
    });

    it('still matches the legacy radilogy spelling if the config still has it', () => {
      const legacy = [{ id: 35, baseurl: 'http://192.168.0.180:9091', apiStarturl: '/medicare/medicare/reports/radilogy?accessionId=' }];

      service.getRadiologyReport(1003, legacy).subscribe();

      const req = httpMock.expectOne(
        'http://192.168.0.180:9091/medicare/medicare/reports/radilogy?accessionId=1003'
      );
      req.flush({ report_url: 'https://example.com/report' });
    });

    it('url encodes the accessionId', () => {
      service.getRadiologyReport('a b&c=1', URLS).subscribe();

      const req = httpMock.expectOne(
        'http://192.168.0.180:9091/medicare/medicare/reports/radiology?accessionId=a%20b%26c%3D1'
      );
      req.flush({ report_url: 'https://example.com/report' });
    });

    it('errors when accessionId is missing', () => {
      let error: any = null;
      service.getRadiologyReport(null, URLS).subscribe({ error: (e: any) => (error = e) });

      expect(error).toBeTruthy();
      expect(error.message).toContain('accessionId');
    });

    it('errors when apiStarturl is an empty string', () => {
      let error: any = null;
      const broken = [{ ...URLS[1], apiStarturl: '' }];
      service.getRadiologyReport(1003, broken).subscribe({ error: (e: any) => (error = e) });

      expect(error).toBeTruthy();
      expect(error.message).toContain('Radiology report API URL is missing');
    });

    it('does not fall back to an unrelated entry when radiology is removed', () => {
      const full: any[] = [];
      for (let i = 0; i < 34; i++) {
        full.push({ id: i, title: `Filler ${i}`, apiStarturl: `/medicare/filler/${i}?` });
      }
      full.push({ id: 34, title: 'Download Report Pathology', baseurl: 'http://192.168.0.180:9091', apiStarturl: '/medicare/medicare/reports/pathology?' });

      let error: any = null;
      service.getRadiologyReport(1003, full).subscribe({ error: (e: any) => (error = e) });

      // Index 34 holds the pathology api, which must not be called.
      expect(error).toBeTruthy();
      expect(error.message).toContain('Radiology report API URL is missing');
    });

    it('errors when the radiology config is absent from urls.json', () => {
      let error: any = null;
      service.getRadiologyReport(1003, []).subscribe({ error: (e: any) => (error = e) });

      expect(error).toBeTruthy();
      expect(error.message).toContain('Radiology report API URL is missing');
    });

    it('returns the report_url payload untouched', () => {
      let body: any = null;
      service.getRadiologyReport(1003, URLS).subscribe((r: any) => (body = r));

      httpMock
        .expectOne('http://192.168.0.180:9091/medicare/medicare/reports/radiology?accessionId=1003')
        .flush({ report_url: 'https://apex24.myhealthbd.com/medicare/f?p=104:113041' });

      expect(body.report_url).toBe('https://apex24.myhealthbd.com/medicare/f?p=104:113041');
    });
  });

  it('accepts either a raw array or a { urls } wrapper', () => {
    service.getRadiologyReport(1003, { urls: URLS }).subscribe();

    const req = httpMock.expectOne(
      'http://192.168.0.180:9091/medicare/medicare/reports/radiology?accessionId=1003'
    );
    req.flush({ report_url: 'https://example.com/report' });
  });
});
