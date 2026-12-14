import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgForm } from '@angular/forms';
import moment from 'moment';
import { DoctorService } from '../../../_core/service/doctor.service';
import { DoctorScheduleModel } from '../../../_core/models/doctor-schedule.model';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { SweetToastService } from '../../../_core/service/sweet-toast.service';


@Component({
  selector: 'app-prepare-schedule',
  templateUrl: './prepare-schedule.component.html',
  styleUrls: ['./prepare-schedule.component.css']
})
export class PrepareScheduleComponent implements OnInit, AfterViewInit {

  @Input() selectedDoctor: any;
  @Output() basicOutput = new EventEmitter<any>();

  doctorScheduleModel: DoctorScheduleModel = new DoctorScheduleModel();
  selectedShift: any;
  scheduleTime: any;
  startDate: any;
  endDate: any;
  stime: any;
  etime: any;
  shiftList: any;
  startTime: Date = new Date();
  endTime: Date = new Date();
  //checkbox
  names: any;
  selectedAll: any;
  dayArr: any = [];
  finalDate: any = [];

  maxEndDate: Date | undefined;
  minEndDate: Date | undefined;

  // doctorScheduleModel = {
  //   avgDurationMin:'',
  //   avgLoadPerDay:'',
  //   blockLoad:'',
  //   etime:null,
  //   stime:null,
  //   startDate:null,
  //   endDate:null,
  //   shiftNo:1,
  //   scheduleDateArr:'',
  // }

  //  doctorScheduleModel = class
  //   {
  //     avgDurationMin: number = 0;
  //     avgLoadPerDay: number = 0;
  //     blockLoad: number = 0;
  //     etime: number = 0;
  //     stime: number = 0;
  //     startDate: Date;
  //     endDate:Date;
  //     shiftNo:number = 1;
  //     scheduleDateArr: any[] = [];
  //   };


  constructor(
    public doctbsModalRef: BsModalRef,
    private doctorService: DoctorService,
    private toastr: SweetToastService
  ) { }


  ngOnInit(): void {
    this.selectedAll = true;
    this.names = [
      { name: 'Sat', selected: true },
      { name: 'Sun', selected: true },
      { name: 'Mon', selected: true },
      { name: 'Tue', selected: true },
      { name: 'Wed', selected: true },
      { name: 'Thu', selected: true },
      { name: 'Fri', selected: true },
    ]

    // this.selectedShift = 1;
    this.selectAll()
    this.findShiftList();


  }

  // // perpare schedule date change start
  // onStartDateChange() {
  //   if (this.doctorScheduleModel.startDate) {
  //     this.maxEndDate = moment(this.doctorScheduleModel.startDate).add(5, 'days').toDate();
  //   } else {
  //     this.maxEndDate = undefined;
  //   }
  // }
  // // perpare schedule date change end



  ngAfterViewInit(): void {

    // this.onChangeShift(this.doctorScheduleModel.shiftNo);
  }


  selectAll() {

    this.dayArr = [];

    for (var i = 0; i < this.names.length; i++) {

      this.names[i].selected = this.selectedAll;
      this.dayArr.push(this.names[i].name);
      // console.log("***", this.dayArr);

    }
  }

  checkIfAllSelected() {
    this.dayArr = [];
    for (var i = 0; i < this.names.length; i++) {
      if (this.names[i].selected == true) {
        this.dayArr.push(this.names[i].name);
        // console.log("dayArr", this.dayArr);
      }
    }
    this.selectedAll = this.names.every(function (item: any) {
      return item.selected == true;
    })
  }


  onChangeShift(e: any) {

    // console.log('e======', e);

    if (e) {
      this.doctorScheduleModel.shiftNo = e;
      this.ShiftTime(e);
    }



    //this.doctorScheduleModel.shiftdtlNo = this.selectedShift;
    // this.doctorScheduleModel.shiftNo = this.selectedShift;
  }

  getArrayOfScheduleDate(strDate: Date, endDate: Date, dayArr: any[]): any[] {
    const dateArr: any[] = [];
    const days: number = moment.duration(moment(endDate).diff(moment(strDate))).asDays() + 1;
    // console.log('days==>', days);
    for (let index = 0; index < days; index++) {
      // console.log(index, 'strDate==>', strDate);
      const dayName: string = moment(strDate).format("ddd");
      // console.log('dayName==>', dayName);
      if (dayArr.find(d => d == dayName)) {
        dateArr.push(moment(new Date(strDate)).format("YYYY-MM-DD"));
      }
      strDate = moment(strDate).add(1, 'days').toDate();
    }
    // console.log('DateArr==>', dateArr);    
    return dateArr;
  }






  onSaveSchedule(form: NgForm): void {

    // console.log("Selected DOctor", this.selectedDoctor);
    this.doctorScheduleModel.doctorNo = this.selectedDoctor.id;
    // console.log("DoctorNo", this.selectedDoctor.id);
    this.doctorScheduleModel.dateRangeArr = this.getArrayOfScheduleDate(this.doctorScheduleModel.startDate, this.doctorScheduleModel.endDate, this.dayArr);
    this.doctorScheduleModel.activeStatus = 1;

    //console.log(this.doctorScheduleModel);

    this.doctorService.createDoctorSchedule(this.doctorScheduleModel).subscribe(
      {
        next: (resArr) => {

          // console.log(resArr);

          for (let res of resArr) {

            if (res.info.success) {
              this.toastr.info(res.data.ScheduleDT + "::" + res.info.message);

            } else {
              this.toastr.warning(res.data.ScheduleDT + "::" + res.info.message);
            }

          }


        }, error: (error) => {
          this.toastr.warning(error)
        }

      });
  }

  secondConvertToHour(totalSeconds: number) {

    let hr = moment.utc(totalSeconds * 1000).format('hh.mm A');

    return hr;
  }

  convertSecondstoTime(totalSeconds: number) {

    let given_seconds = totalSeconds;

    let hours = Math.floor(given_seconds / 3600);
    let minutes = Math.floor((given_seconds - (hours * 3600)) / 60);
    let seconds = given_seconds - (hours * 3600) - (minutes * 60);
    const data = { 'hr': hours, "mm": minutes, "ss": seconds };

    return data;

  }


  ShiftTime(shiftNo: number) {
    let startTime: Date = new Date();
    let endTime: Date = new Date();
    this.selectedShift = shiftNo

    let findShiftObj = this.shiftList.filter((element: any) => { return element.shiftNo == shiftNo })[0];

    const stime = this.secondConvertToHour(findShiftObj.shiftInSec);
    const etime = this.secondConvertToHour(findShiftObj.shiftOutSec);

    const sdatahr = this.convertSecondstoTime(findShiftObj.shiftInSec);
    const edatahr = this.convertSecondstoTime(findShiftObj.shiftOutSec);

    this.scheduleTime = `[${stime} - ${etime}]`;



    startTime.setHours(sdatahr.hr);
    startTime.setSeconds(sdatahr.ss);
    startTime.setMinutes(sdatahr.mm);

    endTime.setHours(edatahr.hr);
    endTime.setSeconds(edatahr.ss);
    endTime.setMinutes(edatahr.mm);

    this.doctorScheduleModel.stime = startTime;
    this.doctorScheduleModel.etime = endTime;
  }


  findShiftList() {

    this.doctorService.findShiftList().subscribe(
      {
        next: (res) => {

          // console.log(res);

          if (res.info.success) {
            this.shiftList = res.data;
            // this.doctorScheduleModel.shiftNo = 1;
            this.onChangeShift(this.doctorScheduleModel.shiftNo);

          }
        },
        error: (error) => {
          // console.log("find shift list error", error);
        }

      });
  }


}
