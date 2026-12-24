import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, finalize, map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

/**
 * Patient (website visitor) accounts. Kept separate from the admin AuthService on purpose:
 * its own storage key, its own header (x-patient-token) and its own backend routes
 * (/fapi/patient/*), so a patient sign-in never touches the admin panel and vice versa.
 */

export interface PatientProfile {
  id: number;
  fullName: string;
  email: string | null;
  phone: string;
  gender: string | null;
  dateOfBirth: string | null;
  address: string | null;
  patientCode: string | null;        // assigned by the lab
  alternatePhone: string | null;
  area: string | null;
  district: string | null;
  nationalId: string | null;
  bloodGroup: string | null;
  guardianName: string | null;
  guardianRelation: string | null;
  emergencyName: string | null;
  emergencyRelation: string | null;
  emergencyPhone: string | null;
  createdAt: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface PackageBooking {
  id: number;
  bookingRef: string;
  packageNo: number;
  packageName: string;
  packagePrice: number | string;
  testCount: number | null;
  isGift: boolean;
  giftFrom: string | null;
  giftMessage: string | null;
  patientName: string;
  mobile: string;
  addressLine: string;
  houseNo: string | null;
  roadNo: string | null;
  blockNo: string | null;
  districtName: string | null;
  thanaName: string | null;
  country: string | null;
  breakfast: string | null;
  payMethod: string | null;
  paymentStatus: 'unpaid' | 'paid' | 'refunded';
  bookingStatus: BookingStatus;
  createdAt: string;
}

export interface NewPackageBooking {
  packageNo: number;
  packageName: string;
  packagePrice: number;
  testCount?: number;
  /** Booked by the signed-in patient for someone else; patientName/mobile/address are the recipient's. */
  isGift?: boolean;
  giftFrom?: string;
  giftMessage?: string;
  patientName: string;
  mobile: string;
  addressLine: string;
  houseNo?: string;
  roadNo?: string;
  blockNo?: string;
  districtNo?: number | null;
  districtName?: string;
  thanaNo?: number | null;
  thanaName?: string;
  country?: string;
  breakfast?: string;
  payMethod?: string;
}

/** Thrown to callers: a readable message plus per-field messages from the API. */
export interface PatientApiError {
  status: number;
  message: string;
  fields: Record<string, string> | null;
}

interface StoredSession {
  token: string;
  expiresAt: string;
  patient: PatientProfile;
}

const STORAGE_KEY = 'patientSession';
const TOKEN_HEADER = 'x-patient-token';

@Injectable({ providedIn: 'root' })
export class PatientAuthService {
  private readonly api = `${environment.baseUrl}${environment.resourceApiUrl}/fapi/patient`;
  private session: StoredSession | null = this.readSession();
  private readonly patientSubject = new BehaviorSubject<PatientProfile | null>(this.session?.patient ?? null);

  /** The signed-in patient, or null. */
  readonly patient$ = this.patientSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  get isLoggedIn(): boolean {
    return !!this.validSession();
  }

  get patient(): PatientProfile | null {
    return this.validSession()?.patient ?? null;
  }

  // ---------- auth ----------

  register(body: { fullName: string; email?: string; phone: string; password: string }): Observable<PatientProfile> {
    return this.http.post<any>(`${this.api}/register`, body).pipe(
      map((res) => this.startSession(res)),
      catchError((e) => this.toError(e))
    );
  }

  login(identifier: string, password: string): Observable<PatientProfile> {
    return this.http.post<any>(`${this.api}/login`, { identifier, password }).pipe(
      map((res) => this.startSession(res)),
      catchError((e) => this.toError(e))
    );
  }

  /** Ends the session on the server (best effort) and locally, then goes to the sign-in page. */
  logout(redirect = true): void {
    const headers = this.headers();
    this.clearSession();
    if (headers) {
      this.http.post(`${this.api}/logout`, {}, { headers }).subscribe({ error: () => undefined });
    }
    if (redirect) this.router.navigate(['/login']);
  }

  // ---------- profile ----------

  refreshProfile(): Observable<PatientProfile> {
    return this.authed<PatientProfile>('GET', '/me').pipe(tap((p) => this.setPatient(p)));
  }

  updateProfile(body: Partial<PatientProfile>): Observable<PatientProfile> {
    return this.authed<PatientProfile>('PUT', '/me', body).pipe(tap((p) => this.setPatient(p)));
  }

  changePassword(currentPassword: string, newPassword: string): Observable<void> {
    return this.authed<void>('PUT', '/me/password', { currentPassword, newPassword });
  }

  // ---------- bookings ----------

  getBookings(): Observable<PackageBooking[]> {
    return this.authed<PackageBooking[]>('GET', '/bookings').pipe(map((rows) => rows ?? []));
  }

  createBooking(body: NewPackageBooking): Observable<PackageBooking> {
    return this.authed<PackageBooking>('POST', '/bookings', body);
  }

  cancelBooking(bookingRef: string): Observable<PackageBooking> {
    return this.authed<PackageBooking>('POST', `/bookings/${encodeURIComponent(bookingRef)}/cancel`, {});
  }

  // ---------- internals ----------

  private authed<T>(method: 'GET' | 'POST' | 'PUT', path: string, body?: any): Observable<T> {
    const headers = this.headers();
    if (!headers) {
      return throwError(() => ({ status: 401, message: 'Please sign in to continue.', fields: null } as PatientApiError));
    }
    return this.http.request<any>(method, `${this.api}${path}`, { body, headers }).pipe(
      map((res) => res?.data as T),
      catchError((e) => this.toError(e))
    );
  }

  private headers(): HttpHeaders | null {
    const s = this.validSession();
    return s ? new HttpHeaders({ [TOKEN_HEADER]: s.token }) : null;
  }

  private startSession(res: any): PatientProfile {
    const data = res?.data;
    if (!data?.token || !data?.patient) throw new Error('Unexpected response from server.');
    this.session = { token: data.token, expiresAt: data.expiresAt, patient: data.patient };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.session));
    this.patientSubject.next(data.patient);
    return data.patient;
  }

  private setPatient(patient: PatientProfile): void {
    if (!this.session || !patient) return;
    this.session = { ...this.session, patient };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.session));
    this.patientSubject.next(patient);
  }

  private clearSession(): void {
    this.session = null;
    localStorage.removeItem(STORAGE_KEY);
    this.patientSubject.next(null);
  }

  private validSession(): StoredSession | null {
    if (this.session && new Date(this.session.expiresAt).getTime() <= Date.now()) {
      this.clearSession();
    }
    return this.session;
  }

  private readSession(): StoredSession | null {
    try {
      const s = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
      return s?.token && s?.patient ? s : null;
    } catch {
      return null;
    }
  }

  private toError(e: any): Observable<never> {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 401 && this.session) {
        // Token expired or revoked on the server: sign out locally.
        this.clearSession();
      }
      const body = typeof e.error === 'object' ? e.error : null;
      const message = body?.info?.message
        || (e.status === 0 ? 'Cannot reach the server. Please check your connection and try again.' : 'Something went wrong. Please try again.');
      return throwError(() => ({ status: e.status, message, fields: body?.error?.fields ?? null } as PatientApiError));
    }
    return throwError(() => ({ status: 0, message: e?.message || 'Something went wrong. Please try again.', fields: null } as PatientApiError));
  }
}
