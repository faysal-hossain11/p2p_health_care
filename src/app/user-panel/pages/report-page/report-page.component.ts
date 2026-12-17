import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NavigationService } from '../../services/navigation.service';
import { SpecialistListService } from '../../services/specialist-list.service';

interface ReportPatient {
  regNo: string | number | null;
  hospitalNumber: string;
  patientName: string;
}

interface PatientReport {
  title: string;
  date: string;
  referredBy: string;
  fileUrl: string;
  kind: ReportKind;
  testTempNo: string | number | null;
  stampNo: string | number | null;
  accessionId: string | number | null;
  downloadName: string;
  raw: any;
}

type ReportKind = 'pathology' | 'radiology';

@Component({
  selector: 'app-report-page',
  templateUrl: './report-page.component.html',
  styleUrl: './report-page.component.css'
})
export class ReportPageComponent implements OnInit, AfterViewInit, OnDestroy {

  private readonly destroy$ = new Subject<void>();
  private readonly phonePattern = /^01\d{9}$/;
  private resendTimer: ReturnType<typeof setInterval> | null = null;
  private lastObservedPhone = '';

  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef<HTMLInputElement>>;

  searchForm!: FormGroup;

  urls: any;

  patients: ReportPatient[] = [];
  reports: PatientReport[] = [];
  selectedPatient: ReportPatient | null = null;
  readonly otpControls: FormControl<string>[] = Array.from(
    { length: 6 },
    () => new FormControl('', { nonNullable: true }),
  );
  otpRequested = false;
  otpVerified = false;
  isSendingOtp = false;
  isVerifyingOtp = false;
  otpMessage = '';
  otpError = '';
  resendSeconds = 0;

  isSearching: boolean = false;
  isReportsLoading: boolean = false;
  hasSearched: boolean = false;

  downloadingKey: string | null = null;
  downloadError: string = '';

  searchError: string = '';
  reportsError: string = '';

  constructor(
    private fb: FormBuilder,
    private specialistListService: SpecialistListService,
    private navigationService: NavigationService,
  ) { }

  ngOnInit(): void {
    this.searchForm = this.fb.group({
      patientId: [''],
      phoneNo: ['', [Validators.required, Validators.pattern(this.phonePattern)]]
    });
    this.loadUrls();
  }

  ngOnDestroy(): void {
    this.clearResendTimer();
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngAfterViewInit(): void {
    this.otpInputs.changes
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        if (this.otpRequested && this.otpInputs.length) {
          this.focusOtpInput(0);
        }
      });
  }

  get phoneNo(): string {
    return (this.searchForm.get('phoneNo')?.value || '').trim();
  }

  get patientId(): string {
    return String(this.searchForm.get('patientId')?.value || '').trim();
  }

  onPatientIdInput(): void {
    if (!this.isSearching && !this.isSendingOtp && !this.selectedPatient) {
      this.patients = [];
      this.hasSearched = false;
      this.searchError = '';
    }
  }

  /** Optional Patient ID (from the receipt) narrows the phone search to the matching HN / Reg no. */
  private filterByPatientId(patients: any[]): any[] {
    const id = this.patientId.toLowerCase();
    if (!id) return patients;
    return patients.filter((p: any) =>
      [p?.hospitalNumber, p?.regNo].some((v) => String(v ?? '').trim().toLowerCase() === id)
    );
  }

  get showNoPatientMessage(): boolean {
    return !this.otpVerified && this.hasSearched && !this.isSearching && !this.isSendingOtp &&
      !this.patients.length && !this.selectedPatient && !this.searchError;
  }

  get currentStep(): number {
    if (this.otpVerified) return 3;
    if (this.selectedPatient) return 2;
    return 1;
  }

  get otpCode(): string {
    return this.otpControls.map((control) => control.value).join('');
  }

  onPhoneInput(event: any): void {
    const digitsOnly = String(event.target.value || '').replace(/\D/g, '').slice(0, 11);
    this.searchForm.get('phoneNo')?.setValue(digitsOnly, { emitEvent: false });

    const phoneChanged = this.lastObservedPhone !== digitsOnly;
    if (phoneChanged) {
      this.lastObservedPhone = digitsOnly;
    }

    if (phoneChanged && !this.isSearching && !this.isSendingOtp && !this.selectedPatient) {
      this.patients = [];
      this.hasSearched = false;
      this.searchError = '';
    }
  }

  submitPhoneSearch(): void {
    this.searchForm.get('phoneNo')?.markAsTouched();
    if (!this.phonePattern.test(this.phoneNo) || this.isSearching || this.isSendingOtp) {
      return;
    }
    if (!this.urls) {
      this.searchError = 'Patient search is unavailable right now. Please try again.';
      return;
    }

    this.patients = [];
    this.hasSearched = true;
    this.searchError = '';
    this.otpError = '';
    this.isSearching = true;
    this.specialistListService
      .getReportPatientListByPhone(this.phoneNo, this.urls)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          if (this.isApiRejected(response)) {
            this.isSearching = false;
            this.searchError = response?.message || 'We could not search that number right now. Please try again.';
            return;
          }

          this.patients = this.filterByPatientId(this.normalizePatients(response));
          this.isSearching = false;
        },
        error: (error: any) => {
          this.isSearching = false;
          this.searchError = 'We could not search that number right now. Please try again.';
          console.error('Phone search request failed', error);
        }
      });
  }

  onOtpInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '');

    if (digits.length > 1) {
      this.setOtpCode(digits, index);
      this.focusOtpInput(Math.min(index + digits.length, 5));
      return;
    }

    this.otpControls[index].setValue(digits.slice(-1));
    if (digits && index < this.otpControls.length - 1) {
      this.focusOtpInput(index + 1);
    }
  }

  onOtpKeydown(event: KeyboardEvent, index: number): void {
    if (event.key === 'Backspace' && !this.otpControls[index].value && index > 0) {
      this.focusOtpInput(index - 1);
    } else if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      this.focusOtpInput(index - 1);
    } else if (event.key === 'ArrowRight' && index < this.otpControls.length - 1) {
      event.preventDefault();
      this.focusOtpInput(index + 1);
    }
  }

  private setOtpCode(digits: string, startIndex: number): void {
    const values = Array(this.otpControls.length).fill('');
    const normalizedDigits = digits.slice(0, this.otpControls.length - startIndex);

    for (let offset = 0; offset < normalizedDigits.length; offset += 1) {
      values[startIndex + offset] = normalizedDigits[offset];
    }

    this.otpControls.forEach((control, index) => {
      control.setValue(values[index], { emitEvent: false });
    });
    this.otpError = '';
  }

  private clearOtpCode(): void {
    this.otpControls.forEach((control) => control.setValue('', { emitEvent: false }));
    this.otpError = '';
  }

  verifyOtp(): void {
    if (this.otpCode.length !== 6 || this.isVerifyingOtp) {
      return;
    }

    this.isVerifyingOtp = true;
    this.otpError = '';
    this.specialistListService.verifyPatientOtp(this.otpCode, this.urls)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.isVerifyingOtp = false;
          if (this.isApiRejected(response)) {
            this.otpError = response?.message || 'That code could not be verified. Check it and try again.';
            return;
          }

          this.otpVerified = true;
          this.otpMessage = '';
          this.clearResendTimer();
          this.loadSelectedPatientReports();
        },
        error: (error: any) => {
          this.isVerifyingOtp = false;
          this.otpError = error?.error?.message || 'That code could not be verified. Check it and try again.';
        }
      });
  }

  resendOtp(): void {
    if (this.resendSeconds > 0 || this.isSendingOtp || !this.selectedPatient) {
      return;
    }
    this.sendOtp(this.selectedPatient.hospitalNumber, true);
  }

  changePhoneNumber(): void {
    this.clearResendTimer();
    this.otpRequested = false;
    this.otpVerified = false;
    this.clearOtpCode();
    this.otpMessage = '';
    this.otpError = '';
    this.searchError = '';
    this.selectedPatient = null;
    this.patients = [];
    this.hasSearched = false;
    this.lastObservedPhone = '';
  }

  private sendOtp(hospitalNumber: string, isResend: boolean): void {
    this.isSendingOtp = true;
    if (isResend) {
      this.otpError = '';
    }

    this.specialistListService.sendPatientOtp(this.phoneNo, hospitalNumber, this.urls)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.isSendingOtp = false;
          this.isSearching = false;
          if (this.isApiRejected(response)) {
            const message = response?.message || 'We could not send a verification code. Please try again.';
            if (isResend) {
              this.otpError = message;
            } else {
              this.otpError = message;
            }
            return;
          }

          this.otpRequested = true;
          this.clearOtpCode();
          this.otpMessage = `A verification code was sent to ${this.phoneNo}.`;
          this.otpError = '';
          this.startResendTimer();
        },
        error: (error: any) => {
          this.isSendingOtp = false;
          this.isSearching = false;
          const message = error?.error?.message || 'We could not send a verification code. Please try again.';
          if (isResend) {
            this.otpError = message;
          } else {
            this.otpError = message;
          }
        }
      });
  }

  private startResendTimer(): void {
    this.clearResendTimer();
    this.resendSeconds = 60;
    this.resendTimer = setInterval(() => {
      this.resendSeconds -= 1;
      if (this.resendSeconds <= 0) {
        this.resendSeconds = 0;
        this.clearResendTimer();
      }
    }, 1000);
  }

  private clearResendTimer(): void {
    if (this.resendTimer) {
      clearInterval(this.resendTimer);
      this.resendTimer = null;
    }
    this.resendSeconds = 0;
  }

  private focusOtpInput(index: number): void {
    this.otpInputs?.get(index)?.nativeElement.focus();
  }

  private isApiRejected(response: any): boolean {
    const status = String(response?.status || '').toLowerCase();
    return response?.success === false || response?.status === false ||
      ['failed', 'failure', 'error'].includes(status);
  }

  onPatientSelect(patient: ReportPatient): void {
    if (this.isSendingOtp || !patient?.hospitalNumber) {
      return;
    }

    this.selectedPatient = patient;
    this.otpRequested = false;
    this.otpVerified = false;
    this.clearOtpCode();
    this.otpMessage = '';
    this.otpError = '';
    this.clearResendTimer();
    this.reports = [];
    this.reportsError = '';
    this.downloadError = '';
    this.downloadingKey = null;
    this.sendOtp(patient.hospitalNumber, false);
  }

  private loadSelectedPatientReports(): void {
    if (!this.selectedPatient) {
      return;
    }

    this.isReportsLoading = true;
    this.specialistListService
      .getReportListByHospitalNumber(this.selectedPatient.hospitalNumber, this.urls)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (resp: any) => {
          this.isReportsLoading = false;
          this.reports = this.normalizeReports(resp);
        },
        error: (error: any) => {
          this.isReportsLoading = false;
          this.reports = [];
          this.reportsError = 'Reports could not be loaded right now. Please try again.';
          console.error('Report list request failed', error);
        }
      });
  }

  resetSearch(): void {
    this.clearResendTimer();
    this.patients = [];
    this.reports = [];
    this.selectedPatient = null;
    this.otpRequested = false;
    this.otpVerified = false;
    this.clearOtpCode();
    this.otpMessage = '';
    this.otpError = '';
    this.hasSearched = false;
    this.isSearching = false;
    this.isSendingOtp = false;
    this.isVerifyingOtp = false;
    this.lastObservedPhone = '';
    this.searchError = '';
    this.reportsError = '';
    this.downloadError = '';
    this.downloadingKey = null;
    this.searchForm.reset();
  }

  backToPatientList(): void {
    this.selectedPatient = null;
    this.reports = [];
    this.otpRequested = false;
    this.otpVerified = false;
    this.clearOtpCode();
    this.otpMessage = '';
    this.otpError = '';
    this.isReportsLoading = false;
    this.clearResendTimer();
    this.reportsError = '';
    this.downloadError = '';
    this.downloadingKey = null;
  }

  getInitials(name: string): string {
    const parts = (name || '').trim().split(/\s+/).filter(Boolean);

    if (!parts.length) {
      return '?';
    }

    return parts.length === 1
      ? parts[0].charAt(0).toUpperCase()
      : (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }

  trackByHospitalNumber(index: number, patient: ReportPatient): string {
    return patient.hospitalNumber;
  }

  trackByReportTitle(index: number, report: PatientReport): string {
    return `${report.title}-${index}`;
  }

  private normalizePatients(resp: any): ReportPatient[] {
    const rawList = this.extractList(resp);

    return rawList
      .filter((item: any) => item?.hospitalNumber)
      .map((item: any) => ({
        regNo: item.regNo ?? null,
        hospitalNumber: String(item.hospitalNumber),
        patientName: item.patientName || 'Patient'
      }));
  }

  private normalizeReports(resp: any): PatientReport[] {
    return this.extractList(resp).map((item: any) => {
      const accessionId = this.pickIdentifier(item, ['accessionId', 'accessionid', 'accessionID']);
      const testTempNo = this.pickIdentifier(item, ['testTempNo', 'testtempno', 'tempTestNo', 'testNo']);
      const stampNo = this.pickIdentifier(item, ['stampNo', 'stampno', 'stamp']);

      // Radiology is identified by the presence of an accession id, which is
      // the only field the report list carries for that type.
      const kind: ReportKind = accessionId !== null ? 'radiology' : 'pathology';

      const title =
        item?.testName ||
        item?.itemName ||
        item?.reportName ||
        item?.investigation ||
        item?.description ||
        'Diagnostic Report';

      return {
        title,
        date: item?.reportDate || item?.billDate || item?.date || item?.createdDate || '',
        referredBy: item?.referredBy || item?.doctorName || '',
        fileUrl:
          item?.fileUrl ||
          item?.reportUrl ||
          item?.downloadUrl ||
          item?.documentUrl ||
          item?.url ||
          '',
        kind,
        testTempNo,
        stampNo,
        accessionId,
        downloadName: this.buildFileName(title, kind),
        raw: item
      };
    });
  }

  // The report list field names are not consistent in casing between backends,
  // so the lookup is case-insensitive.
  private pickIdentifier(item: any, keys: string[]): string | number | null {
    if (!item || typeof item !== 'object') {
      return null;
    }

    const lowerCased = new Map<string, any>();
    Object.keys(item).forEach((key) => lowerCased.set(key.toLowerCase(), item[key]));

    for (const key of keys) {
      const value = item[key] ?? lowerCased.get(key.toLowerCase());
      if (value !== null && value !== undefined && value !== '') {
        return value;
      }
    }
    return null;
  }

  private buildFileName(title: string, kind: ReportKind): string {
    const safe = String(title || 'report')
      .replace(/[^\w\s.-]/g, '')
      .trim()
      .replace(/\s+/g, '-');

    return `${safe || 'report'}-${kind}.pdf`;
  }

  // Both kinds open in a new tab. Navigation uses a target="_blank" anchor rather
  // than window.open: window.open from this async callback gets popup-blocked, and
  // the "download" anchor fallback then forces a save instead of viewing.
  downloadReport(report: PatientReport): void {
    if (this.downloadingKey) return;

    if (!this.canDownload(report)) {
      this.downloadError = 'Report download is not available right now. Please try again later.';
      return;
    }

    this.downloadError = '';
    this.downloadingKey = this.reportKey(report);

    if (report.kind === 'radiology') {
      this.loadRadiologyReport(report);
    } else {
      this.loadPathologyReport(report);
    }
  }

  private failReport(message: string): void {
    this.downloadingKey = null;
    this.downloadError = message;
  }

  // No "download" attribute, otherwise the browser saves the file instead of
  // rendering it in the PDF viewer.
  private openInNewTab(url: string): void {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  }

  private loadRadiologyReport(report: PatientReport): void {
    this.specialistListService
      .getRadiologyReport(report.accessionId, this.urls)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (resp: any) => {
          this.downloadingKey = null;

          const reportUrl = resp?.report_url || resp?.data?.report_url || resp?.url || '';
          if (!reportUrl) {
            this.failReport('This radiology report is not available yet. Please try again later.');
            return;
          }

          this.openInNewTab(reportUrl);
        },
        error: (error: any) => {
          this.failReport('This radiology report could not be opened. Please try again.');
          console.error('Radiology report request failed', error);
        }
      });
  }

  private loadPathologyReport(report: PatientReport): void {
    this.specialistListService
      .getPathologyReport(report.testTempNo, report.stampNo, this.urls)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (resp: any) => {
          this.downloadingKey = null;

          if (resp?.success === false) {
            this.failReport(resp?.error?.message || 'This report is not available yet.');
            return;
          }

          const base64 = resp?.data;
          if (!base64) {
            this.failReport('This report is not available yet. Please try again later.');
            return;
          }

          this.showBase64Pdf(base64);
        },
        error: (error: any) => {
          this.failReport('This report could not be opened. Please try again.');
          console.error('Pathology report request failed', error);
        }
      });
  }

  // Revoking straight after navigation can cancel the new tab's own load and
  // leave a blank viewer, so the object URL is released on a timer instead.
  private showBase64Pdf(base64: string): void {
    const clean = String(base64).includes(',')
      ? String(base64).split(',').pop() || ''
      : String(base64);

    try {
      const bytes = Uint8Array.from(atob(clean), (char) => char.charCodeAt(0));
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const objectUrl = URL.createObjectURL(blob);

      this.openInNewTab(objectUrl);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
    } catch (error) {
      this.downloadError = 'This report could not be opened. Please try again.';
      console.error('Could not decode pathology PDF', error);
    }
  }

  isDownloading(report: PatientReport): boolean {
    return this.downloadingKey === this.reportKey(report);
  }

  // Mirrors the url lookup in SpecialistListService so the button reflects the
  // config that will actually be used, including the positional fallback.
  private getReportApiConfig(report: PatientReport): any {
    const urls = Array.isArray(this.urls) ? this.urls : this.urls?.urls;

    if (!Array.isArray(urls)) {
      return null;
    }

    const isPathology = report.kind === 'pathology';

    const matches = (url: any) =>
      isPathology
        ? url?.title === 'Download Report Pathology' || url?.apiStarturl?.includes('reports/pathology')
        : url?.title === 'Download Report Radiology' ||
          url?.apiStarturl?.includes('reports/radiology') ||
          url?.apiStarturl?.includes('reports/radilogy');

    const found = urls.find(matches);

    if (found) {
      return found;
    }

    // Positional fallback is only safe if that slot really holds this kind of
    // report. Otherwise a shifted or trimmed array would hand back an unrelated
    // config and the button would call the wrong API.
    const positional = urls[isPathology ? 33 : 34];
    return matches(positional) ? positional : null;
  }

  // The button is only enabled when the matching apiStarturl carries a real
  // path. An empty or missing value means there is nothing to call.
  canDownload(report: PatientReport): boolean {
    const config = this.getReportApiConfig(report);
    const apiStartUrl = config?.apiStarturl;

    if (typeof apiStartUrl !== 'string' || !apiStartUrl.trim()) {
      return false;
    }

    // The path must carry more than just the trailing '?' separator.
    return apiStartUrl.split('?')[0].trim().length > 0;
  }

  private reportKey(report: PatientReport): string {
    return `${report.kind}-${report.accessionId ?? report.testTempNo ?? report.title}-${report.stampNo ?? ''}`;
  }

  private extractList(resp: any): any[] {
    const list = resp?.items || resp?.obj || resp?.data || resp;

    return Array.isArray(list) ? list : [];
  }

  private loadUrls(): void {
    const storedUrls = this.readStoredUrls();

    if (storedUrls) {
      this.urls = storedUrls;
      return;
    }

    this.navigationService.getUrlFromJson().subscribe({
      next: (resp: any) => {
        if (resp?.success && resp?.urls) {
          this.urls = resp.urls;
          localStorage.setItem('urls', JSON.stringify(resp.urls));
        } else {
          console.error('urls.json does not contain any usable API url');
        }
      },
      error: (error: any) => console.error('Could not load urls.json', error)
    });
  }

  private readStoredUrls(): any {
    const storedData = localStorage.getItem('urls');

    if (!storedData) {
      return null;
    }

    try {
      const parsed = JSON.parse(storedData);
      return Array.isArray(parsed) && parsed.length ? parsed : null;
    } catch (error) {
      return null;
    }
  }
}
