import { TestBed, ComponentFixture, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { ReportPageComponent } from './report-page.component';

const URLS: any[] = [
  {
    id: 31,
    title: 'Download Report Phone Search',
    baseurl: 'https://reports.example',
    apiStarturl: '/medicare/medicare/online-appointment-api/phoneSearch?phoneNo='
  },
  {
    id: 32,
    title: 'Download Report Hospital Number Search',
    baseurl: 'http://192.168.0.180:9091',
    apiStarturl: '/medicare/medicare/online-appointment-api/reportShow?hospitalNumber='
  },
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
    apiStarturl: '/medicare/medicare/online-appointment-api/otpSent?phoneNo=&hospitalNumber='
  },
  {
    id: 37,
    title: 'OTP Verify API',
    baseurl: 'https://otp.example',
    apiStarturl: '/medicare/medicare/online-appointment-api/otpVerify?otpCode='
  }
];

// Minimal valid single-page PDF, base64 encoded, for blob decoding assertions.
const TINY_PDF_BASE64 =
  'JVBERi0xLjQKJcTl8uXrp/Og0M/CGvhl8k5MTQyMCBvYmoKNzAKZW5kb2JqCjU0CjAKc3RyZWFtCkVuZG9iagoyNyAwIFIKN1sKNzAKZW5kb2JqCjY0CiUlRU9G';

describe('ReportPageComponent - report download flow', () => {
  let component: ReportPageComponent;
  let fixture: ComponentFixture<ReportPageComponent>;
  let httpMock: HttpTestingController;
  let localStorageUrls: string | null;

  beforeEach(() => {
    localStorageUrls = localStorage.getItem('urls');
    localStorage.setItem('urls', JSON.stringify(URLS));

    TestBed.configureTestingModule({
      declarations: [ReportPageComponent],
      imports: [HttpClientTestingModule]
    });

    fixture = TestBed.createComponent(ReportPageComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);

    // These are logic tests, so the template is never rendered. urls is injected
    // directly instead of via ngOnInit, which would need the full component tree.
    component.urls = URLS;
  });

  afterEach(() => {
    httpMock.verify();
    if (localStorageUrls === null) {
      localStorage.removeItem('urls');
    } else {
      localStorage.setItem('urls', localStorageUrls);
    }
  });

  function selectPatientAndLoadReports(patient: any, response: any): void {
    if (!component.searchForm) {
      component.ngOnInit();
    }
    component.searchForm.get('phoneNo')?.setValue('01712345678');
    component.onPatientSelect(patient);
    httpMock.expectOne(request => request.url.includes('otpSent')).flush({ success: true });

    '123456'.split('').forEach((digit, index) => component.otpControls[index].setValue(digit));
    component.verifyOtp();
    httpMock.expectOne(request => request.url.includes('otpVerify')).flush({ success: true });
    httpMock.expectOne(request => request.url.includes('reportShow')).flush(response);
    tick();
  }

  it('creates', () => {
    expect(component).toBeTruthy();
  });

  it('builds the phone search form on init', () => {
    component.ngOnInit();

    expect(component.searchForm).toBeTruthy();
    expect(component.searchForm.get('phoneNo')?.hasError('required')).toBe(true);
  });

  it('rejects a malformed phone number', () => {
    component.ngOnInit();
    const ctrl = component.searchForm.get('phoneNo');

    ctrl?.setValue('12345');
    expect(ctrl?.hasError('pattern')).toBe(true);

    ctrl?.setValue('01712345678');
    expect(ctrl?.valid).toBe(true);
  });

  it('keeps sequential OTP typing in order and strips non-numeric input', () => {
    '721261'.split('').forEach((digit, index) => {
      component.onOtpInput({ target: { value: digit } } as unknown as Event, index);
    });
    expect(component.otpCode).toBe('721261');

    component.otpControls.forEach(control => control.setValue(''));
    component.onOtpInput({ target: { value: '7a21261' } } as unknown as Event, 0);
    expect(component.otpCode).toBe('721261');
  });

  it('distributes a complete OTP pasted into the first input', () => {
    component.onOtpInput({ target: { value: '721261' } } as unknown as Event, 0);

    expect(component.otpControls.map(control => control.value)).toEqual(['7', '2', '1', '2', '6', '1']);
    expect(component.otpCode).toBe('721261');
  });

  it('searches only after submit, requires patient selection before OTP, and loads reports after verification', fakeAsync(() => {
    component.ngOnInit();
    component.onPhoneInput({ target: { value: '0171234567' } });
    expect(httpMock.match(request => request.url.includes('phoneSearch')).length).toBe(0);

    component.onPhoneInput({ target: { value: '01712345678' } });
    expect(httpMock.match(request => request.url.includes('phoneSearch')).length).toBe(0);

    component.submitPhoneSearch();
    httpMock.expectOne(
      'https://reports.example/medicare/medicare/online-appointment-api/phoneSearch?phoneNo=01712345678'
    ).flush({ items: [
      { regNo: 10, hospitalNumber: 'H12610017181', patientName: 'First Patient' },
      { regNo: 11, hospitalNumber: 'H12610017182', patientName: 'Selected Patient' }
    ] });

    expect(component.patients.length).toBe(2);
    expect(component.selectedPatient).toBeNull();
    expect(component.otpRequested).toBe(false);
    httpMock.expectNone(request => request.url.includes('otpSent'));

    component.onPatientSelect(component.patients[1]);
    httpMock.expectOne(
      'https://otp.example/medicare/medicare/online-appointment-api/otpSent?phoneNo=01712345678&hospitalNumber=H12610017182'
    ).flush({ success: true });

    expect(component.selectedPatient?.regNo).toBe(11);
    expect(component.otpRequested).toBe(true);
    tick();
    component.onPhoneInput({ target: { value: '01712345678' } });
    httpMock.expectNone(request => request.url.includes('otpSent'));

    '765686'.split('').forEach((digit, index) => component.otpControls[index].setValue(digit));
    component.verifyOtp();
    httpMock.expectOne(
      'https://otp.example/medicare/medicare/online-appointment-api/otpVerify?otpCode=765686'
    ).flush({ success: true });

    httpMock.expectOne(
      'http://192.168.0.180:9091/medicare/medicare/online-appointment-api/reportShow?hospitalNumber=H12610017182'
    ).flush({ items: [{ testName: 'CBC', testTempNo: 25, stampNo: 1 }] });

    expect(component.otpVerified).toBe(true);
    expect(component.selectedPatient?.hospitalNumber).toBe('H12610017182');
    expect(component.reports.length).toBe(1);
    expect(component.reports[0].title).toBe('CBC');
    component.ngOnDestroy();
  }));

  describe('report type detection', () => {
    it('treats an item carrying accessionId as radiology', fakeAsync(() => {
      selectPatientAndLoadReports(
        { regNo: 1, hospitalNumber: 'H1', patientName: 'Test' },
        {
          items: [
            { testName: 'CT Scan', accessionId: 1003, reportDate: '2026-01-01' }
          ]
        }
      );

      fixtureDetect();

      expect(component.reports.length).toBe(1);
      expect(component.reports[0].kind).toBe('radiology');
      expect(component.reports[0].accessionId).toBe(1003);
    }));

    it('treats an item without accessionId as pathology', fakeAsync(() => {
      selectPatientAndLoadReports(
        { regNo: 1, hospitalNumber: 'H1', patientName: 'Test' },
        {
          items: [
            { testName: 'CBC', testTempNo: 1003, stampNo: 1260000576249, reportDate: '2026-01-01' }
          ]
        }
      );

      fixtureDetect();

      expect(component.reports.length).toBe(1);
      expect(component.reports[0].kind).toBe('pathology');
      expect(component.reports[0].testTempNo).toBe(1003);
      expect(component.reports[0].stampNo).toBe(1260000576249);
    }));

    it('reads identifiers regardless of casing', fakeAsync(() => {
      selectPatientAndLoadReports(
        { regNo: 1, hospitalNumber: 'H1', patientName: 'Test' },
        { items: [{ testName: 'USG', ACCESSIONID: 55, testtempno: 77, stampno: 88 }] }
      );
      fixtureDetect();

      expect(component.reports[0].kind).toBe('radiology');
      expect(component.reports[0].accessionId).toBe(55);
    }));
  });

  describe('opening a pathology report', () => {
    it('calls the pathology api and opens the decoded pdf in a new tab', fakeAsync(() => {
      const opened: { href: string; target: string; hasDownload: boolean } = {
        href: '',
        target: '',
        hasDownload: true
      };

      const realCreate = document.createElement.bind(document);
      spyOn(document, 'createElement').and.callFake(((tag: string) => {
        const el = realCreate(tag) as any;
        if (tag === 'a') {
          el.click = () => {
            opened.href = el.href;
            opened.target = el.target;
            opened.hasDownload = el.hasAttribute('download');
          };
        }
        return el;
      }) as any);

      const pathologyReport: any = {
        kind: 'pathology',
        testTempNo: 1003,
        stampNo: 1260000576249,
        title: 'CBC',
        downloadName: 'CBC-pathology.pdf'
      };

      component.downloadReport(pathologyReport);

      const req = httpMock.expectOne(
        'http://192.168.0.180:9091/medicare/medicare/reports/pathology?testTempNo=1003&stampNo=1260000576249'
      );
      expect(req.request.method).toBe('GET');
      req.flush({ success: true, data: TINY_PDF_BASE64 });

      // Consumes the 60s blob revoke timer.
      tick(60000);

      // The anchor must not carry a "download" attribute, or the browser saves
      // the file instead of rendering it in the pdf viewer.
      expect(opened.href.startsWith('blob:')).toBe(true);
      expect(opened.target).toBe('_blank');
      expect(opened.hasDownload).toBe(false);
      expect(component.downloadError).toBe('');
    }));
  });

  describe('opening a radiology report', () => {
    it('calls the radiology api and opens the returned report_url in a new tab', fakeAsync(() => {
      let href = '';
      let target = '';
      let hadDownload = true;

      const realCreate = document.createElement.bind(document);
      spyOn(document, 'createElement').and.callFake(((tag: string) => {
        const el = realCreate(tag) as any;
        if (tag === 'a') {
          el.click = () => {
            href = el.href;
            target = el.target;
            hadDownload = el.hasAttribute('download');
          };
        }
        return el;
      }) as any);

      const radiologyReport: any = {
        kind: 'radiology',
        accessionId: 1003,
        title: 'CT Scan',
        downloadName: 'CT-radiology.pdf'
      };

      component.downloadReport(radiologyReport);

      const req = httpMock.expectOne(
        'http://192.168.0.180:9091/medicare/medicare/reports/radiology?accessionId=1003'
      );
      req.flush({ report_url: 'https://apex24.myhealthbd.com/medicare/f?p=104:113041' });

      tick();

      expect(href).toBe('https://apex24.myhealthbd.com/medicare/f?p=104:113041');
      expect(target).toBe('_blank');
      expect(hadDownload).toBe(false);
    }));

    it('shows an error when the radiology response has no report_url', fakeAsync(() => {
      component.downloadReport({ kind: 'radiology', accessionId: 1003, title: 'CT' } as any);

      httpMock
        .expectOne('http://192.168.0.180:9091/medicare/medicare/reports/radiology?accessionId=1003')
        .flush({});

      tick();

      expect(component.downloadError).toBeTruthy();
      expect(component.downloadingKey).toBeNull();
    }));
  });

  describe('download button state when apiStarturl is unusable', () => {
    const pathologyReport: any = { kind: 'pathology', testTempNo: 1003, stampNo: 1, title: 'CBC' };
    const radiologyReport: any = { kind: 'radiology', accessionId: 1003, title: 'CT' };

    it('enables both buttons when both apiStarturls are set', () => {
      expect(component.canDownload(pathologyReport)).toBe(true);
      expect(component.canDownload(radiologyReport)).toBe(true);
    });

    it('disables the pathology button when its apiStarturl is an empty string', () => {
      component.urls = [
        { id: 34, title: 'Download Report Pathology', baseurl: 'http://192.168.0.180:9091', apiStarturl: '' },
        URLS[2]
      ];

      expect(component.canDownload(pathologyReport)).toBe(false);
      expect(component.canDownload(radiologyReport)).toBe(true);
    });

    it('disables the radiology button when its apiStarturl is an empty string', () => {
      component.urls = [
        URLS[1],
        { id: 35, title: 'Download Report Radiology', baseurl: 'http://192.168.0.180:9091', apiStarturl: '' }
      ];

      expect(component.canDownload(radiologyReport)).toBe(false);
      expect(component.canDownload(pathologyReport)).toBe(true);
    });

    it('disables the button when apiStarturl is only the ? separator', () => {
      component.urls = [
        { id: 34, title: 'Download Report Pathology', baseurl: 'http://192.168.0.180:9091', apiStarturl: '?' },
        URLS[2]
      ];

      expect(component.canDownload(pathologyReport)).toBe(false);
    });

    it('disables the button when apiStarturl is only whitespace', () => {
      component.urls = [
        URLS[1],
        { id: 35, title: 'Download Report Radiology', baseurl: 'http://192.168.0.180:9091', apiStarturl: '   ' }
      ];

      expect(component.canDownload(radiologyReport)).toBe(false);
    });

    it('disables the button when apiStarturl is missing entirely', () => {
      component.urls = [
        { id: 34, title: 'Download Report Pathology', baseurl: 'http://192.168.0.180:9091' },
        URLS[2]
      ];

      expect(component.canDownload(pathologyReport)).toBe(false);
    });

    it('disables the button when the whole config entry is missing', () => {
      component.urls = [URLS[1]];

      expect(component.canDownload(radiologyReport)).toBe(false);
    });

    it('disables pathology when its entry is removed from a full urls array', () => {
      // A realistic 35-entry array with the pathology entry dropped. Index 33 then
      // holds "Download Report Phone Search", whose apiStarturl is non-empty, so a
      // naive positional fallback would wrongly enable the button.
      const full: any[] = [];
      for (let i = 0; i < 33; i++) {
        full.push({ id: i, title: `Filler ${i}`, apiStarturl: `/medicare/filler/${i}?` });
      }
      full.push({ id: 33, title: 'Download Report Phone Search', baseurl: 'http://192.168.0.180:9091', apiStarturl: '/medicare/medicare/online-appointment-api/phoneSearch?phoneNo=' });
      full.push({ id: 35, title: 'Download Report Radiology', baseurl: 'http://192.168.0.180:9091', apiStarturl: '/medicare/medicare/reports/radiology?accessionId=' });

      expect(full[33].title).toBe('Download Report Phone Search');

      component.urls = full;

      expect(component.canDownload(pathologyReport)).toBe(false);
      expect(component.canDownload(radiologyReport)).toBe(true);
    });

    it('disables radiology when its entry is removed from a full urls array', () => {
      const full: any[] = [];
      for (let i = 0; i < 34; i++) {
        full.push({ id: i, title: `Filler ${i}`, apiStarturl: `/medicare/filler/${i}?` });
      }
      full.push({ id: 34, title: 'Download Report Pathology', baseurl: 'http://192.168.0.180:9091', apiStarturl: '/medicare/medicare/reports/pathology?' });

      expect(full[34].title).toBe('Download Report Pathology');

      component.urls = full;

      expect(component.canDownload(radiologyReport)).toBe(false);
      expect(component.canDownload(pathologyReport)).toBe(true);
    });

    it('falls back to the positional entry when it genuinely holds this kind', () => {
      // Titles renamed, but the entries are still in their expected slots.
      component.urls = [
        { id: 0, title: 'Unrelated', baseurl: 'http://x', apiStarturl: '/a?' },
        { id: 34, title: 'Renamed Pathology', baseurl: 'http://192.168.0.180:9091', apiStarturl: '/medicare/medicare/reports/pathology?' }
      ];

      // Build a full-length array so index 33 lands on the pathology entry.
      const padded: any[] = [];
      for (let i = 0; i < 33; i++) {
        padded.push({ id: i, title: `Filler ${i}`, apiStarturl: `/f/${i}?` });
      }
      padded.push({ id: 34, title: 'Renamed Pathology', baseurl: 'http://192.168.0.180:9091', apiStarturl: '/medicare/medicare/reports/pathology?' });

      component.urls = padded;

      expect(component.canDownload(pathologyReport)).toBe(true);
    });

    it('disables the button when urls has not loaded at all', () => {
      component.urls = null;
      expect(component.canDownload(pathologyReport)).toBe(false);
      expect(component.canDownload(radiologyReport)).toBe(false);

      component.urls = { urls: URLS };
      expect(component.canDownload(pathologyReport)).toBe(true);
    });

    it('does not fire a request when the config is unusable', () => {
      component.urls = [
        { id: 34, title: 'Download Report Pathology', baseurl: 'http://192.168.0.180:9091', apiStarturl: '' },
        URLS[2]
      ];

      component.downloadReport(pathologyReport);

      // httpMock.verify() in afterEach asserts nothing was left pending.
      expect(component.downloadError).toBeTruthy();
      expect(component.downloadingKey).toBeNull();
    });

    it('still allows a valid report when the other kind is misconfigured', fakeAsync(() => {
      component.urls = [
        { id: 34, title: 'Download Report Pathology', baseurl: 'http://192.168.0.180:9091', apiStarturl: '' },
        URLS[2]
      ];

      component.downloadReport(radiologyReport);

      httpMock
        .expectOne('http://192.168.0.180:9091/medicare/medicare/reports/radiology?accessionId=1003')
        .flush({ report_url: 'https://example.com/r' });
      tick();

      expect(component.downloadError).toBe('');
      expect(component.downloadingKey).toBeNull();
    }));
  });

  describe('error handling', () => {
    it('surfaces a pathology "report not found" message', fakeAsync(() => {
      component.downloadReport({ kind: 'pathology', testTempNo: 1003, stampNo: 1, title: 'CBC' } as any);

      httpMock
        .expectOne(r => r.url.includes('reports/pathology'))
        .flush({ success: false, error: { code: '404', message: 'Report not found.' } });

      tick();

      expect(component.downloadError).toBe('Report not found.');
    }));

    it('releases the loading lock when the pathology request fails', fakeAsync(() => {
      component.downloadReport({ kind: 'pathology', testTempNo: 1003, stampNo: 1, title: 'CBC' } as any);

      httpMock
        .expectOne(r => r.url.includes('reports/pathology'))
        .flush('boom', { status: 500, statusText: 'Server Error' });

      tick();

      expect(component.downloadingKey).toBeNull();
      expect(component.downloadError).toBeTruthy();
    }));

    it('releases the loading lock when the radiology request fails', fakeAsync(() => {
      component.downloadReport({ kind: 'radiology', accessionId: 1003, title: 'CT' } as any);

      httpMock
        .expectOne(r => r.url.includes('reports/radiology'))
        .flush('boom', { status: 404, statusText: 'Not Found' });

      tick();

      expect(component.downloadingKey).toBeNull();
      expect(component.downloadError).toBeTruthy();
    }));
  });

  function fixtureDetect(): void {
    // The template is not exercised here, so no change detection is required.
  }
});
