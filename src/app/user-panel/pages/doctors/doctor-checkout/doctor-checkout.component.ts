import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { NavigationService } from '../../../services/navigation.service';
import { SpecialistListService } from '../../../services/specialist-list.service';

@Component({
  selector: 'app-doctor-checkout',
  templateUrl: './doctor-checkout.component.html',
  styleUrl: './doctor-checkout.component.css'
})
export class DoctorCheckoutComponent implements OnInit {
  @Input() modalMode: boolean = false;
  @Input() doctorNo: string | null = null;
  @Input() doctorInfoInput: any = null;
  @Input() appointment: any = null;
  @Output() booked = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();
  @Output() slotUnavailable = new EventEmitter<void>();

  srcPhone: string = '';
  isClickSearch: boolean = false;
  isClickProceed: boolean = false;
  isSlotChecking: boolean = false;
  isAgreed: boolean = false;
  patValid: boolean = true;
  declarativeFormCaptchaValue: any = null;
  birthDate: any = null;
  maxDate: Date = new Date();
  validPhone: boolean = true;
  ageYyInvalid: boolean = false;
  ageMmInvalid: boolean = false;
  ageDdInvalid: boolean = false;

  genderList: any[] = [
    { name: 'Male', value: 1 },
    { name: 'Female', value: 2 },
    { name: 'Other', value: 3 },
  ];

  paymodeList: any[] = [];
  urls: any;

  loginCustomLayout: any = { companyClassName: '' };

  doctorInfo: any = {
    docDegree: '',
    jobtitle: '',
    specializationName: '',
  };

  paymentSecurityText: string = '';
  privacyPolicyText: string = '';
  privacyTextObj: any = { activeStatus: false, text1: '', text2: '' };

  appointmentBooked: any = {
    patientType: 1,
    regNo: '',
    patientName: '',
    dobDate: null,
    phoneMobile: '',
    email: '',
    nid: '',
    birthCertificate: '',
    passport: '',
    address: '',
    gender: null,
    ageYy: null,
    ageMm: null,
    ageDd: null,
    doctorNo: null,
    doctorName: '',
    appointDate: new Date(),
    slotSl: null,
    slotNo: null,
    shiftNo: 1,
    companyNo: 1,
    consultationType: null,
    startTime: new Date(),
    endTime: new Date(),
    opdConsultationFee: 0,
    paymodeNo: null,
  };

  constructor(
    private toastr: ToastrService,
    private navigationService: NavigationService,
    private specialistListService: SpecialistListService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadUrlsFromStorage();
    if (this.doctorInfoInput) {
      this.doctorInfo = this.doctorInfoInput;
    }

    if (this.appointment) {
      if (this.appointment.doctorNo != null) {
        this.appointmentBooked.doctorNo = this.appointment.doctorNo;
      }
      if (this.appointment.doctorName != null) {
        this.appointmentBooked.doctorName = this.appointment.doctorName;
      }
      if (this.appointment.appointDate != null) {
        this.appointmentBooked.appointDate = this.appointment.appointDate;
      }
      if (this.appointment.slotSl != null && this.appointment.slotSl !== '') {
        this.appointmentBooked.slotSl = this.appointment.slotSl;
      }
      if (this.appointment.slotNo != null && this.appointment.slotNo !== '') {
        this.appointmentBooked.slotNo = this.appointment.slotNo;
      }
      if (this.appointment.shiftNo != null && this.appointment.shiftNo !== '') {
        this.appointmentBooked.shiftNo = this.appointment.shiftNo;
      }
      if (this.appointment.consultationType != null) {
        this.appointmentBooked.consultationType = this.appointment.consultationType;
      }
      if (this.appointment.companyNo != null && this.appointment.companyNo !== '') {
        this.appointmentBooked.companyNo = this.appointment.companyNo;
      }
      if (this.appointment.startTime != null) {
        this.appointmentBooked.startTime = this.appointment.startTime;
      }
      if (this.appointment.endTime != null) {
        this.appointmentBooked.endTime = this.appointment.endTime;
      }
      if (this.appointment.opdConsultationFee != null) {
        this.appointmentBooked.opdConsultationFee = this.appointment.opdConsultationFee;
      }
    }
  }

  loadUrlsFromStorage() {
    const storedData = localStorage.getItem('urls');

    if (storedData) {
      try {
        this.urls = JSON.parse(storedData);
      } catch (error) {
        this.getUrls();
      }
    } else {
      this.getUrls();
    }

    this.loadPaymodeList();

    if (this.urls) {
      this.checkSlotAvailability();
    }
  }

  getUrls() {
    this.navigationService.getUrlFromJson().subscribe({
      next: (resp: any) => {
        if (resp.success && resp.urls) {
          this.urls = resp.urls;
          localStorage.setItem('urls', JSON.stringify(resp.urls));
          this.loadPaymodeList();
          this.checkSlotAvailability();
        }
      },
      error: (err: any) => console.error('load urls error: ', err),
    });
  }

  checkSlotAvailability() {
    if (!this.urls || !this.doctorNo || this.isSlotChecking) {
      return;
    }

    const shiftNo = this.appointmentBooked.shiftNo;
    const companyNo = this.appointmentBooked.companyNo;
    const slotDate = this.appointmentBooked.appointDate
      ? moment(this.appointmentBooked.appointDate).format('YYYY-MM-DD')
      : moment().format('YYYY-MM-DD');

    this.isSlotChecking = true;

    this.specialistListService
      .checkOnlineSlotAviablelity(this.doctorNo, shiftNo, companyNo, slotDate, this.urls)
      .subscribe({
        next: (res: any) => {
          this.isSlotChecking = false;

          const available =
            res &&
            (res.success === true ||
              res.success === 'true' ||
              res.actionFlag === '1' ||
              res.actionFlag === 1 ||
              (res.actionFlag === undefined && res.success === undefined));

          if (!available) {
            this.toastr.warning('This slot is no longer available. Please select another slot.');
            this.slotUnavailable.emit();
          }
        },
        error: (err: any) => {
          this.isSlotChecking = false;
          console.error('check online slot availability error: ', err);
        },
      });
  }

  loadPaymodeList() {
    if (!this.urls) {
      return;
    }

    this.specialistListService.getPaymodeList(this.urls).subscribe({
      next: (res: any) => {
        if (Array.isArray(res)) {
          this.paymodeList = res;
        } else if (Array.isArray(res?.obj)) {
          this.paymodeList = res.obj;
        } else if (Array.isArray(res?.items)) {
          this.paymodeList = res.items;
        }

        if (this.paymodeList && this.paymodeList.length > 0) {
          this.appointmentBooked.paymodeNo = this.paymodeList[0].payModeNo;
        }

        // console.log('paymodeList', this.paymodeList);
      },
      error: (err: any) => console.error('get paymode list error: ', err),
    });
  }

  dateCalc(event: any) {
    this.birthDate = event;
    this.appointmentBooked.dobDate = event ? event : null;

    if (!event) {
      this.appointmentBooked.ageYy = null;
      this.appointmentBooked.ageMm = null;
      this.appointmentBooked.ageDd = null;
      this.checkAge();
      return;
    }

    const dob = moment(event);
    const now = moment();

    if (dob.isValid() && dob.isBefore(now)) {
      const years = now.diff(dob, 'years');
      const afterYears = dob.clone().add(years, 'years');
      const months = now.diff(afterYears, 'months');
      const afterMonths = afterYears.clone().add(months, 'months');
      const days = now.diff(afterMonths, 'days');

      this.appointmentBooked.ageYy = years;
      this.appointmentBooked.ageMm = months;
      this.appointmentBooked.ageDd = days;
    }

    this.checkAge();
  }

  checkAge() {
    const yy = this.appointmentBooked.ageYy;
    const mm = this.appointmentBooked.ageMm;
    const dd = this.appointmentBooked.ageDd;

    this.ageYyInvalid = yy != null && (yy < 1 || yy > 129);
    this.ageMmInvalid = mm != null && (mm < 0 || mm > 11);
    this.ageDdInvalid = dd != null && (dd < 0 || dd > 30);

    // Reverse sync: when an age is entered, calculate the DOB automatically.
    const hasYear = yy !== null && yy !== undefined && yy !== '';

    if (hasYear && !this.ageYyInvalid) {
      const dob = moment()
        .startOf('day')
        .subtract(Number(yy), 'years')
        .subtract(
          mm !== null && mm !== undefined && mm !== '' ? Number(mm) : 0,
          'months',
        )
        .subtract(
          dd !== null && dd !== undefined && dd !== '' ? Number(dd) : 0,
          'days',
        )
        .toDate();

      this.birthDate = dob;
      this.appointmentBooked.dobDate = dob;
    }
  }

  phoneValidation() {
    const phone = this.appointmentBooked.phoneMobile;
    this.validPhone = !phone || /^01[3-9]\d{8}$/.test(phone);
  }

  emailValidation() {
    const email = this.appointmentBooked.email;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return false;
    }
    return true;
  }

  isAgreedCheck(event: any) {
    this.isAgreed = event?.target?.checked ?? this.isAgreed;
  }

  searchByHnIdOrPhoneNo() {
    // TODO: wire up existing patient search (HN ID / phone) API
    // console.log('search patient by HN ID or phone: ', this.srcPhone);
  }

  clearPatient() {
    this.srcPhone = '';
    this.appointmentBooked.regNo = '';
  }

  bookedAppointment(form: any) {
    if (!form || this.isClickProceed) {
      return;
    }

    if (this.appointmentBooked.patientType === 2 && !this.appointmentBooked.regNo) {
      this.toastr.warning('Please select an existing patient.');
      return;
    }

    if (!this.emailValidation()) {
      this.toastr.warning('Please provide a valid email address.');
      return;
    }

    if (!this.validPhone) {
      this.toastr.warning('Please provide a valid mobile number (01XXXXXXXXX).');
      return;
    }

    if (this.ageYyInvalid || this.ageMmInvalid || this.ageDdInvalid) {
      this.toastr.warning('Please provide a valid age.');
      return;
    }

    this.isClickProceed = true;

    const genderMap: any = { 1: 'M', 2: 'F', 3: 'O' };

    const payload = {
      doctorNo: this.appointmentBooked.doctorNo,
      appointDate: this.appointmentBooked.appointDate
        ? moment(this.appointmentBooked.appointDate).format('YYYY-MM-DD')
        : moment().format('YYYY-MM-DD'),
      shiftdtlNo: this.appointmentBooked.shiftNo,
      slotNo: this.appointmentBooked.slotNo,
      regNo: this.appointmentBooked.regNo || null,
      patientType: this.appointmentBooked.patientType,
      patientName: this.appointmentBooked.patientName,
      phoneMobile: this.appointmentBooked.phoneMobile,
      email: this.appointmentBooked.email || null,
      dob: this.appointmentBooked.dobDate
        ? moment(this.appointmentBooked.dobDate).format('YYYY-MM-DD')
        : null,
      ageDd: this.appointmentBooked.ageDd,
      ageMm: this.appointmentBooked.ageMm,
      ageYy: this.appointmentBooked.ageYy,
      gender: genderMap[this.appointmentBooked.gender] || null,
      address: this.appointmentBooked.address,
      consultationType: this.appointmentBooked.consultationType,
      companyNo: this.appointmentBooked.companyNo,
      nid: this.appointmentBooked.nid || null,
      birthCertificateNo: this.appointmentBooked.birthCertificate || null,
      passport: this.appointmentBooked.passport || null,
    };

    // console.log('Appointment booking payload: ', payload);

    // 1. verify the slot is still free
    this.specialistListService
      .checkSlotStatus(this.appointmentBooked.slotNo, this.urls)
      .subscribe({
        next: (res: any) => {
          const actionFlag = res?.model?.actionFlag ?? res?.model?.actionFlag ?? res?.model?.actionFlag;

          if (actionFlag !== undefined && String(actionFlag) === '0') {
            this.isClickProceed = false;
            this.toastr.warning('Please select another slot.');
            this.appointmentBooked.paymentArray = undefined;
            return;
          }

          // 2. book the appointment
          this.specialistListService
            .bookAppointment(payload, this.urls)
            .subscribe({
              next: (bookRes: any) => {
                this.isClickProceed = false;

                if (!bookRes && bookRes.success === false) {
                  this.toastr.warning(bookRes?.errorMsg || 'Please select another slot.');
                  return;
                }

                const savedObj = {
                  ...this.appointmentBooked,
                  ...payload,
                  ...(bookRes?.obj || {}),
                };
                localStorage.setItem('appoientmentObj', JSON.stringify(savedObj));

                this.toastr.success('Your appointment request has been placed successfully.');
                this.declarativeFormCaptchaValue = null;
                this.booked.emit(savedObj);
                this.router.navigate(['/appointment-confirmation']);
              },
              error: (err: any) => {
                this.isClickProceed = false;
                console.error('book appointment error: ', err);
                this.toastr.warning('Appointment booking failed. Please select another slot.');
              },
            });
        },
        error: (err: any) => {
          this.isClickProceed = false;
          console.error('check slot status error: ', err);
          this.toastr.warning('Unable to verify the slot. Please try again.');
        },
      });
  }
}