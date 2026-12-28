import { Component, OnInit } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { take } from 'rxjs/operators';
import { SweetToastService } from '../../../admin-panel/_core/service/sweet-toast.service';
import { SpecialistListService } from '../../services/specialist-list.service';
import { RegisterPatientListComponent } from '../register-patient-list/register-patient-list.component';
import { TestBookingReceiptComponent } from '../test-booking-receipt/test-booking-receipt.component';

interface BookingItem {
  itemNo: number;
  itemName: string;
  itemTypeNo: number;
  itemTypeName: string;
  buName: string;
  buNo: number;
  salesPrice: number;
}

@Component({
  selector: 'app-test-confirmation-order',
  templateUrl: './test-confirmation-order.component.html',
  styleUrl: './test-confirmation-order.component.css'
})
export class TestConfirmationOrderComponent implements OnInit {
  cart: BookingItem[] = [];
  totalPrice = 0;
  urls: any[] = [];
  bookingDate = '';
  bookingTime = '';
  onBookingSuccess?: () => void;
  registeredPatientMobile = '';
  registeredPatientHospitalNumber = '';
  isPatientSearchLoading = false;
  paymodeList: any[] = [];
  selectedPaymodeNo: string | number | null = null;
  declarativeFormCaptchaValue: string | null = null;
  showMoreInfo = false;
  isSaving = false;
  errorMessage = '';
  dobDate: Date | null = null;
  age = '';
  today = new Date();
  form = {
    registeredPatient: false,
    salutation: '',
    firstName: '',
    lastName: '',
    gender: '',
    dob: '',
    ageYY: '',
    ageMM: '',
    ageDD: '',
    mobile: '',
    email: '',
    bloodGroup: '',
    sampleCollection: false,
    fatherName: '',
    motherName: '',
    maritalStatus: '',
    spouseName: '',
    religion: '',
    nationalId: '',
    passport: '',
    address: '',
    preferredSampleCallDate: '',
    expectedReportDeliveryDate: '',
    foreignTraveler: 'No',
    tentativeVisitDate: '',
    ticketNumber: '',
    countryOfArrival: '',
  };

  constructor(
    public bsModalRef: BsModalRef,
    private specialistListService: SpecialistListService,
    private toastr: SweetToastService,
    private modalService: BsModalService,
  ) {}

  ngOnInit(): void {
    this.loadPaymodeList();
  }

  onRegisteredPatientChange(registered: boolean): void {
    if (!registered) {
      this.registeredPatientMobile = '';
      this.registeredPatientHospitalNumber = '';
    }
  }

  onRegisteredPatientKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.searchRegisteredPatient();
    }
  }

  searchRegisteredPatient(): void {
    const searchValue = this.registeredPatientMobile.trim();
    if (!searchValue || this.isPatientSearchLoading) {
      return;
    }

    this.isPatientSearchLoading = true;
    this.specialistListService.getRegisteredPatientList(searchValue, this.urls).subscribe({
      next: (response: any) => {
        this.isPatientSearchLoading = false;
        const patients = this.extractPatients(response);
        if (!patients.length) {
          this.toastr.info('No registered patient was found.');
          return;
        }

        this.modalService.show(RegisterPatientListComponent, {
          class: 'modal-md',
          initialState: {
            patients,
            onPatientSelected: (patient: any) => this.populateRegisteredPatient(patient),
          },
        });
      },
      error: () => {
        this.isPatientSearchLoading = false;
        this.toastr.error('Unable to search registered patients. Please try again.');
      },
    });
  }

  private loadPaymodeList(): void {
    if (!this.urls?.length) {
      return;
    }

    this.specialistListService.getPaymodeList(this.urls).subscribe({
      next: (response: any) => {
        if (Array.isArray(response)) {
          this.paymodeList = response;
        } else if (Array.isArray(response?.obj)) {
          this.paymodeList = response.obj;
        } else if (Array.isArray(response?.items)) {
          this.paymodeList = response.items;
        } else {
          this.paymodeList = [];
        }

        if (this.paymodeList.length && this.selectedPaymodeNo === null) {
          this.selectedPaymodeNo = this.paymodeList[0].payModeNo;
        }
      },
      error: () => {
        this.paymodeList = [];
      },
    });
  }

  private extractPatients(response: any): any[] {
    const patients = response?.items ?? response?.patients ?? response?.obj ??
      response?.data?.items ?? response?.data?.patients ?? response?.data;
    return Array.isArray(patients) ? patients : patients ? [patients] : [];
  }

  private populateRegisteredPatient(patient: any): void {
    const fullName = patient?.patient_name || patient?.patientName || patient?.name || '';
    const nameParts = String(fullName).trim().split(/\s+/).filter(Boolean);
    this.form.salutation = patient?.salutation || '';
    this.form.firstName = patient?.first_name || patient?.firstName || nameParts.shift() || '';
    this.form.lastName = patient?.last_name || patient?.lastName || nameParts.join(' ');
    this.form.gender = patient?.gender || '';
    this.form.mobile = patient?.mobile || patient?.mobileNo || patient?.phone || this.registeredPatientMobile;
    this.form.email = patient?.email || '';
    this.form.bloodGroup = patient?.blood_group || patient?.bloodGroup || '';
    this.form.address = patient?.address || '';
    this.form.fatherName = patient?.father_name || patient?.fatherName || '';
    this.form.motherName = patient?.mother_name || patient?.motherName || '';
    this.form.nationalId = patient?.national_id || patient?.nationalId || '';
    this.form.religion = patient?.religion || '';
    this.form.spouseName = patient?.spouse_name || patient?.spouseName || '';
    this.form.passport = patient?.passport_no || patient?.passportNo || patient?.passport || '';
    this.registeredPatientHospitalNumber = patient?.hospital_number || patient?.hospitalNumber || '';

    const dateOfBirth = patient?.dob || patient?.date_of_birth || patient?.dateOfBirth;
    const parsedDate = dateOfBirth ? new Date(dateOfBirth) : null;
    if (parsedDate && !Number.isNaN(parsedDate.getTime())) {
      this.onDobChange(parsedDate);
    }
  }

  toggleMoreInfo(): void {
    this.showMoreInfo = !this.showMoreInfo;
  }

  onDobChange(value: Date | null): void {
    if (!value || value > this.today) {
      this.dobDate = null;
      this.form.dob = '';
      this.age = '';
      return;
    }

    this.dobDate = value;
    this.form.dob = this.formatDateFromDate(value);
    this.age = this.calculateAge(value);
  }

  closeModal(): void {
    this.bsModalRef.hide();
  }

  saveBooking(): void {
    if (this.isSaving) {
      return;
    }

    this.errorMessage = '';
    const validationMessage = this.validateForm();
    if (validationMessage) {
      this.errorMessage = validationMessage;
      this.toastr.warning(validationMessage);
      return;
    }

    this.isSaving = true;
    this.specialistListService.createDiagnosticItemBooking(this.buildPayload(), this.urls).subscribe({
      next: (response) => {
        if (response?.success === false || response?.status === false) {
          this.handleSaveError(response?.message || response?.info?.message || 'Unable to create the booking.');
          return;
        }

        const reference = this.extractBookingReference(response);
        const receipt = {
          reference,
          tests: this.cart.map(({ itemName, salesPrice }) => ({ itemName, salesPrice })),
          bookingDate: this.bookingDate,
          bookingTime: this.bookingTime,
          totalPrice: this.totalPrice,
        };
        this.onBookingSuccess?.();
        const showReceipt = () => {
          this.modalService.show(TestBookingReceiptComponent, {
            class: 'modal-dialog-centered booking-receipt-modal-wrapper',
            initialState: receipt,
          });
        };
        const modalHidden = this.bsModalRef.onHidden;
        if (modalHidden) {
          modalHidden.pipe(take(1)).subscribe(showReceipt);
        }
        this.bsModalRef.hide();
        if (!modalHidden) {
          showReceipt();
        }
      },
      error: (error) => {
        this.handleSaveError(error?.error?.message || error?.message || 'Unable to create the booking. Please try again.');
      },
    });
  }

  private validateForm(): string {
    if (!this.cart.length) {
      return 'Please select at least one test.';
    }

    if (!this.form.firstName.trim()) {
      return 'Please enter the first name.';
    }

    if (!this.form.lastName.trim()) {
      return 'Please enter the last name.';
    }

    if (!this.form.dob.trim()) {
      return 'Please enter the date of birth.';
    }

    if (!this.form.mobile.trim()) {
      return 'Please enter the mobile number.';
    }

    if (!this.selectedPaymodeNo) {
      return 'Please select a payment mode.';
    }

    if (!this.declarativeFormCaptchaValue) {
      return 'Please complete the reCAPTCHA.';
    }

    return '';
  }

  private extractBookingReference(response: any): string {
    const sources = [
      response,
      response?.data,
      response?.data?.data,
      response?.data?.obj,
      response?.data?.booking,
      response?.result,
      response?.obj,
      response?.info,
    ];
    const keys = [
      'bookingRef',
      'booking_ref',
      'bookingReference',
      'booking_reference',
      'referenceNumber',
      'reference_number',
      'referenceNo',
      'reference_no',
      'bookingNo',
      'booking_no',
      'bookingNumber',
      'booking_number',
      'refNo',
      'ref_no',
    ];

    for (const source of sources) {
      for (const key of keys) {
        const value = source?.[key];
        if ((typeof value === 'string' && value.trim()) || typeof value === 'number') {
          return typeof value === 'string' ? value.trim() : String(value);
        }
      }
    }

    return '';
  }

  private buildPayload(): any {
    const userInfo = this.getStoredUserInfo();
    const payload = {
      salutation: this.form.salutation.trim().toUpperCase(),
      first_name: this.form.firstName.trim(),
      last_name: this.form.lastName.trim(),
      gender: this.form.gender,
      dob: this.formatDate(this.form.dob),
      mobile: this.form.mobile.trim(),
      email: this.form.email.trim(),
      blood_group: this.form.bloodGroup,
      address: this.form.address.trim(),
      father_name: this.form.fatherName.trim(),
      mother_name: this.form.motherName.trim(),
      national_id: this.form.nationalId.trim(),
      religion: this.form.religion,
      spouse_name: this.form.spouseName.trim(),
      passport_no: this.form.passport.trim(),
      pref_date: this.formatDate(this.form.preferredSampleCallDate),
      exp_date: this.formatDate(this.form.expectedReportDeliveryDate),
      foreign_traveler: this.form.foreignTraveler === 'Yes' ? 'Y' : 'N',
      tentative_visit_date: this.formatDate(this.form.tentativeVisitDate),
      ticket_number: this.form.ticketNumber.trim(),
      country_arrival: this.form.countryOfArrival.trim(),
      hospital_number: this.registeredPatientHospitalNumber,
      paymode_no: this.selectedPaymodeNo,
      sample_collection: this.form.sampleCollection,
      company_no: Number(userInfo?.company_no ?? userInfo?.companyNo ?? userInfo?.defaultCompanyId ?? 1),
      user_no: Number(userInfo?.user_no ?? userInfo?.userNo ?? userInfo?.userId ?? userInfo?.id ?? 100),
      items: this.cart.map((item) => ({
        item_no: item.itemNo,
        item_name: item.itemName,
        sales_price: Number(item.salesPrice) || 0,
        itemtype_no: item.itemTypeNo,
        itemtype_name: item.itemTypeName,
        bu_no: item.buNo,
        bu_name: item.buName,
      })),
    };

    // console.log('Item booking final payload:', payload);
    return payload;
  }

  private formatDate(value: string): string {
    const trimmedValue = value.trim();
    if (!trimmedValue) {
      return '';
    }

    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmedValue);
    if (isoMatch) {
      return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
    }

    const slashMatch = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(trimmedValue);
    if (slashMatch) {
      return `${slashMatch[1].padStart(2, '0')}/${slashMatch[2].padStart(2, '0')}/${slashMatch[3]}`;
    }

    return trimmedValue;
  }

  private formatDateFromDate(value: Date): string {
    const day = String(value.getDate()).padStart(2, '0');
    const month = String(value.getMonth() + 1).padStart(2, '0');
    return `${day}/${month}/${value.getFullYear()}`;
  }

  private calculateAge(dateOfBirth: Date): string {
    const today = new Date(this.today.getFullYear(), this.today.getMonth(), this.today.getDate());
    const birthDate = new Date(dateOfBirth.getFullYear(), dateOfBirth.getMonth(), dateOfBirth.getDate());

    if (birthDate > today) {
      return '';
    }

    let years = today.getFullYear() - birthDate.getFullYear();
    let cursor = this.addMonthsClamped(birthDate, years * 12);

    if (cursor > today) {
      years--;
      cursor = this.addMonthsClamped(birthDate, years * 12);
    }

    let months = 0;
    while (months < 11) {
      const nextMonth = this.addMonthsClamped(cursor, 1);
      if (nextMonth > today) {
        break;
      }

      cursor = nextMonth;
      months++;
    }

    const days = Math.floor((today.getTime() - cursor.getTime()) / 86400000);
    return `${years}/${months}/${days}`;
  }

  private addMonthsClamped(value: Date, months: number): Date {
    const targetMonth = value.getMonth() + months;
    const targetYear = value.getFullYear() + Math.floor(targetMonth / 12);
    const normalizedMonth = ((targetMonth % 12) + 12) % 12;
    const lastDayOfMonth = new Date(targetYear, normalizedMonth + 1, 0).getDate();
    const targetDay = Math.min(value.getDate(), lastDayOfMonth);

    return new Date(targetYear, normalizedMonth, targetDay);
  }

  private getStoredUserInfo(): any {
    try {
      const storedUserInfo = localStorage.getItem('userInfo');
      return storedUserInfo ? JSON.parse(storedUserInfo) : null;
    } catch {
      return null;
    }
  }

  private handleSaveError(message: string): void {
    this.isSaving = false;
    this.errorMessage = message;
    this.toastr.error(message);
  }
}
