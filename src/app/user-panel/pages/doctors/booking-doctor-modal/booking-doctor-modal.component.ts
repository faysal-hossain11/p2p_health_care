import { Component, OnInit } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { NavigationService } from '../../../services/navigation.service';
import { SpecialistListService } from '../../../services/specialist-list.service';
import { CompanyInfoService } from '../../../services/companyInfo.service';

@Component({
  selector: 'app-booking-doctor-modal',
  templateUrl: './booking-doctor-modal.component.html',
  styleUrl: './booking-doctor-modal.component.css'
})
export class BookingDoctorModalComponent implements OnInit {
  doctorNo: string | null = null;
  appointmentUrl: string = '';
  title: string = 'Book Appointment';
  urls: any;
  patTypeNo: any;
  patValid: boolean = true;
  patTypeList: any[] = [];
  conTypeNo: any;
  conTypeList: any[] = [];
  doctorInfo: any;
  scheduleStatusList: any[] = [];
  consultationFee: any = '0';
  appointmentDate: Date = new Date();
  today: Date = new Date();
  maxDate: Date = new Date(new Date().setDate(new Date().getDate() + 30));
  slotGroups: any[] | null = null;
  selectedSlot: any;
  isSlotLoading: boolean = false;
  isCheckoutVisible: boolean = false;
  onClose: any = new Subject();

  constructor(
    public bsModalRef: BsModalRef,
    private specialistListService: SpecialistListService,
    private navigationService: NavigationService,
    private companyInfoService: CompanyInfoService,
    private toastr: ToastrService,
  ) {}

  ngOnInit(): void {
    this.onClose = new Subject();
    this.loadPatientTypes();
    this.getSlotList();
  }

  loadPatientTypes() {
    const storedUrls = localStorage.getItem('urls');

    if (storedUrls) {
      this.urls = JSON.parse(storedUrls);
      this.getPatientTypeList();
      this.loadDoctorDetails();
    } else {
      this.navigationService.getUrlFromJson().subscribe({
        next: (resp: any) => {
          if (resp.success && resp.urls) {
            this.urls = resp.urls;
            localStorage.setItem('urls', JSON.stringify(resp.urls));
            this.getPatientTypeList();
            this.loadDoctorDetails();
          }
        },
        error: (err: any) => console.error('load urls error: ', err),
      });
    }
  }

  loadDoctorDetails() {
    if (!this.urls || !this.doctorNo) {
      return;
    }

    this.companyInfoService
      .getDoctorInfo({ doctorNo: this.doctorNo }, this.urls)
      .subscribe({
        next: (res: any) => {
          this.doctorInfo = res?.obj;
          // console.log('this.doctorInfo', this.doctorInfo);
        },
        error: (err: any) => console.error('get doctor info error: ', err),
      });

    this.specialistListService
      .getDoctorSchedules(this.doctorNo, this.urls)
      .subscribe({
        next: (res: any) => {
          this.scheduleStatusList = Array.isArray(res) ? res : res?.items || [];
        },
        error: (error: any) => console.error('Error fetching schedule: ', error),
      });

    this.getConsultationFee();
  }

  getConsultationFee() {
    if (!this.urls || !this.doctorNo || this.patTypeNo == null || this.conTypeNo == null) {
      return;
    }

    this.specialistListService
      .getConsultationFee(this.doctorNo, this.patTypeNo, this.conTypeNo, this.urls)
      .subscribe({
        next: (res: any) => {
          if (res && res.obj != null) {
            this.consultationFee = res.obj;
          }
          // console.log('this.consultationFee', this.consultationFee);
        },
        error: (err: any) =>
          console.error('get consultation fee error: ', err),
      });
  }

  getPatientTypeList() {
    this.specialistListService
      .getPatientTypeList(this.doctorNo || '', this.urls)
      .subscribe({
        next: (res: any) => {
          if (Array.isArray(res)) {
            this.patTypeList = res;
          } else if (res?.items) {
            this.patTypeList = res.items;
          }

          if (this.patTypeList && this.patTypeList.length > 0) {
            this.patTypeNo = this.patTypeList[0].patientTypeNo;
            // console.log("this.patTypeNo", this.patTypeNo)
            this.loadConsultationList();
          }
        },
        error: (err: any) =>
          console.error('get patient type list error: ', err),
      });
  }

  loadConsultationList() {
    this.specialistListService
      .getConsultationList(this.doctorNo || '', this.patTypeNo, this.urls)
      .subscribe({
        next: (res: any) => {
          if (Array.isArray(res)) {
            this.conTypeList = res;
          } else if (res?.items) {
            this.conTypeList = res.items;
          }

          if (this.conTypeList && this.conTypeList.length > 0) {
            this.conTypeNo = this.conTypeList[0].no;
            this.getConsultationFee();
          }
        },
        error: (err: any) =>
          console.error('get consultation list error: ', err),
      });
  }

  getSlotList(date: Date = this.appointmentDate) {
    this.isSlotLoading = true;
    this.selectedSlot = null;

    const appointDate = moment(date).format('YYYY-MM-DD');

    // console.log('API date:', appointDate);

    this.specialistListService
      .getSlotList(this.doctorNo || '', appointDate, this.urls)
      .subscribe({
        next: (res: any) => {
          const data = Array.isArray(res) ? res : res?.items;

          const shiftMap: any = {};

          (data || []).forEach((slot: any) => {
            const shiftName = slot.groupShiftName || slot.shift || 'Morning';

            const shiftNo = slot.groupShiftNo || slot.shiftdtlNo || 0;

            const key = `${shiftNo}_${shiftName}`;

            if (!shiftMap[key]) {
              shiftMap[key] = {
                shiftNo,
                name: shiftName,
                slots: [],
              };
            }

            shiftMap[key].slots.push({
              ...slot,
              showTime: this.getSlotTime(slot),
            });
          });

          this.slotGroups = Object.values(shiftMap).sort(
            (a: any, b: any) => (a.shiftNo || 0) - (b.shiftNo || 0),
          );

          this.isSlotLoading = false;
        },

        error: (err: any) => {
          console.error('get slot list error:', err);
          this.slotGroups = [];
          this.isSlotLoading = false;
        },
      });
  }

  getSlotTime(slot: any) {
    return slot?.startTime ? moment(slot.startTime).format('hh:mm A') : '';
  }

  // onDateChange(event: any) {
  //   if (event) {
  //     this.getSlotList();
  //   }
  // }

  onDateChange(event: Date) {
    if (event) {
      this.appointmentDate = event;
      this.getSlotList(event);
    }
  }

  // onClickToday() {
  //   this.appointmentDate = new Date();
  //   this.getSlotList();
  // }

  onClickToday() {
    const today = new Date();

    this.appointmentDate = today;
    this.getSlotList(today);
  }

  onSelectSlot(slot: any) {
    if (slot.appointStatus === 1 || slot.appointStatus === 8) {
      return;
    }

    if (this.isSlotExpired(slot)) {
      this.toastr.warning('This slot is expired. Please select another slot.');
      return;
    }

    this.selectedSlot = slot;
  }

  isSlotBooked(slot: any): boolean {
    return slot.appointStatus === 1 || slot.appointStatus === 8;
  }

  isSlotExpired(slot: any): boolean {
    if (!slot?.startTime) {
      return false;
    }

    const raw = String(slot.startTime);

    // Full date+time value (e.g. ISO "2024-05-22T10:44:00") -> compare directly.
    if (/\d{4}/.test(raw)) {
      const parsed = moment(raw);

      if (parsed.isValid()) {
        return parsed.isSameOrBefore(moment());
      }
    }

    // Time-only value ("10:44:00", "10:44 AM", "4:44 PM", ...) -> extract the
    // clock time and combine it with the selected appointment date.
    const match = raw.match(
      /(\d{1,2})\s*:\s*(\d{2})(?::\d{2})?\s*(AM|PM|am|pm)?/,
    );

    if (!match) {
      return false;
    }

    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const meridiem = (match[3] || '').toUpperCase();

    if (hours > 23 || minutes > 59) {
      return false;
    }

    if (meridiem === 'PM' && hours < 12) {
      hours += 12;
    } else if (meridiem === 'AM' && hours === 12) {
      hours = 0;
    }

    return moment(this.appointmentDate)
      .startOf('day')
      .hours(hours)
      .minutes(minutes)
      .seconds(0)
      .milliseconds(0)
      .isSameOrBefore(moment());
  }

  modelClose() {
    this.onClose.next(true);
    this.bsModalRef?.hide();
  }

  onBooked(bookResult: any) {
    this.modelClose();
  }

  onConfirmBooking() {
    if (!this.selectedSlot) {
      return;
    }

    this.isCheckoutVisible = true;
  }

  backToSlots() {
    this.isCheckoutVisible = false;
  }

  get checkoutAppointment(): any {
    return {
      doctorName: this.doctorInfo?.doctorName || '',
      doctorNo: this.doctorNo,
      appointDate: this.appointmentDate,
      slotSl: this.selectedSlot?.slotSl,
      slotNo: this.selectedSlot?.slotNo,
      shiftNo: this.selectedSlot?.groupShiftNo || this.selectedSlot?.shiftdtlNo || 1,
      consultationType: this.conTypeNo,
      companyNo:
        this.selectedSlot?.companyNo ||
        this.doctorInfo?.companyNo ||
        this.urls?.[7]?.compNo ||
        1,
      startTime: this.selectedSlot?.startTime
        ? moment(this.selectedSlot.startTime).toDate()
        : null,
      endTime: this.selectedSlot?.endTime
        ? moment(this.selectedSlot.endTime).toDate()
        : null,
      opdConsultationFee: this.consultationFee,
    };
  }
}
