import { Component, OnInit, ViewChild } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
// import { RosterModalComponent } from './roster-modal/roster-modal.component';
// import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { Observable, Subject, Subscriber } from 'rxjs';
// import { DoctorScheduleService } from './../_coreGlobalAppointment/services/doctor-schedule.service';
import { mergeMap } from 'rxjs/operators';

import { AuthService } from '../../service/auth.service';
import { DatePipe } from '@angular/common';
// import { ConsultingDoctorModel } from './../_coreGlobalAppointment/models/consultingDoctor.model';
import { SweetToastService } from '../_core/service/sweet-toast.service';
// import { SlotModalComponent } from './slot-modal/slot-modal.component';
import moment from 'moment';
import { DoctorScheduleModel } from '../_core/models/doctor-schedule.model';
import { DoctorService } from '../_core/service/doctor.service';
import { DoctorScheduleService } from '../_core/service/doctorSchedule.service';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';

import 'datatables.net';
import $ from 'jquery';


@Component({
  selector: 'app-doctors-schedule',
  templateUrl: './doctors-schedule.component.html',
  styleUrls: ['./doctors-schedule.component.css'],
})
export class DoctorsScheduleComponent implements OnInit {
  
  //for dataGrid
  @ViewChild('doctorScheduleTable') drScheduleTable: { nativeElement: any; } | undefined;
  drScheduleGrid: any;
  drScheduleGridObj: any;
  // consultingDoctorModel: ConsultingDoctorModel = new ConsultingDoctorModel();
  doctorScheduleModel: any;
  deleteSchBtn: boolean | undefined;

  selectedDoctorNo: number | undefined;
  appointDate: DatePipe | undefined;

  //modal
  bsModalRef: BsModalRef | undefined;
  onClose: Subject<boolean> | undefined;
  //for typeahead


  selectedDoctor: string | null | undefined;
  typeaheadLoading: boolean | undefined;
  noResult = false;
  SelectedItemName: string = "";
  patientDetail: any = {};
  careOfDetail: any = {};
  searchObject: any = {};
  yearList:any[]= [];
  filterDate: Date = new Date();
  selectedMonth = new DatePipe('en-US').transform(this.filterDate, 'MM');
  selectedYear = new DatePipe('en-US').transform(this.filterDate, 'y');
  selectedShift: any = "0";
  selectedDate: any = null;

  scheduleList: any[] = [];
  deletObjList: any[] = [];

  months: any = [
    { "name": "January", "id": "01" }, { "name": "February", "id": "02" },
    { "name": "March", "id": "03" }, { "name": "April", "id": "04" },
    { "name": "May", "id": "05" }, { "name": "June", "id": "06" },
    { "name": "July", "id": "07" }, { "name": "August", "id": "08" },
    { "name": "September", "id": "09" }, { "name": "October", "id": "10" },
    { "name": "November", "id": "11" }, { "name": "December", "id": "12" },
  ]
  shifts: any = [
    { "name": "All", "id": "0" },
    { "name": "Morning", "id": "1" },
    { "name": "Evening", "id": "2" },
    { "name": "Midnight", "id": "3" }
  ]


   drDatasource: Observable<any[]> | undefined;
  // drDatasource = [
  //   { doctorId: 1, doctorName: 'Alabama', buName: 'South' },
  //   { doctorId: 2, doctorName: 'Alaska', buName: 'West' },
  //   { doctorId: 3, doctorName: 'Arizona', buName: 'West' },
  //   { doctorId: 4, doctorName: 'Arkansas', buName: 'South' },
  //   { doctorId: 5, doctorName: 'California', buName: 'West' },
  // ];

  constructor(
    private modalService: BsModalService,
    private authService: AuthService,
    private doctorService:DoctorService,
    private doctorScheduleService:DoctorScheduleService,
    // private doctorScheduleService: DoctorScheduleService,
    private toastr: SweetToastService
  ) { }

  ngOnInit() {
    this.getYearsList();
    this.initiateDoctorData()
    this.initDrScheduleGrid();

    
    this.searchObject.selectedYear = this.selectedYear;
    this.searchObject.selectedMonth = this.selectedMonth;
    this.searchObject.selectedShift = this.selectedShift;
    
  }

  initDrScheduleGrid() {
    // let that = this;
    // this.drScheduleGrid = $(this.drScheduleTable.nativeElement);

    let that = this;
    this.drScheduleGrid = $('#doctor-schedule-table');
    // $.fn.dataTable.ext.errMode = 'none';
    
    ($.fn as any).dataTable.ext.errMode = 'none';

    this.drScheduleGridObj = this.drScheduleGrid.DataTable({
      pagingType: 'full_numbers',
      pageLength: 50,
      serverSide: true,
      processing: true,
      dom: 'lrtp',
      deferLoading: 0,

      ajax: {
        url: this.doctorScheduleService.doctorScheduleGrid(),
        type: "GET",
        data: function (sendData:any) {
          sendData.doctorId= that.searchObject.doctorId;
          sendData.year = that.searchObject.selectedYear;
          sendData.month = that.searchObject.selectedMonth;
          sendData.shiftNo = that.searchObject.selectedShift;
          sendData.date = that.searchObject.date;
        },
        beforeSend: function (xhr:any) {
          xhr.setRequestHeader('Authorization', "bearer " + that.authService.getAccessToken());
          xhr.setRequestHeader('Content-Type', "application/json");
        },
        dataSrc: function (response:any) {
          response.draw = response.obj.draw;
          response.recordsTotal = response.obj.recordsTotal;
          response.recordsFiltered = response.obj.recordsFiltered;
          if (response.message == "Data Empty ") {
            that.toastr.warning("Data Empty");
          } 
          // if (response.recordsTotal > 0) {
          // }
          that.scheduleList = response.obj.data;

          return response.obj.data;
        },
        error: function (request:any) {
          console.error("request.responseText", request.responseText);
        }
      },

      "initComplete": function(settings :any, json:any) {
        that.allCheckboxAction();
      },

      "order": [[0, "asc"]],
      columns: [
        {
          // 'visible': false,
          title: 'Schedule Date',
          data: 'scheduleDT',
          name: 'scheduleDT',
          render: (data:any) => {
            return new DatePipe('en-US').transform(new Date(data), 'dd/MM/yyyy');
          }
        },
        {
          title: 'Schedule Day',
          orderable: false,
          data: 'scheduleDay',
    
        },
        {
          title: 'Shift Name',
          data: 'shiftNo',
          render: (data: any, type: any, row: any) => {
            return row.shiftName;
          }
        },
        {
          title: 'Start Time',
          data: 'startTime',
          render: (data:any) => {
            return new DatePipe('en-US').transform(new Date(data), 'h:mm a');
          }
        },
        {
          title: 'End Time',
          data: 'endTime',
          render: (data:any) => {
            return new DatePipe('en-US').transform(new Date(data), 'h:mm a');
          }
        },
 
     
        // {
        //   width: '200px',
        //   title: 'Action',
        //   class: 'text-center',
        //   data: 'scheduleDT',
        //   "orderable": false,
        //   render: (data:any, type:any, row:any) => {
        //     return `<button type="button" class="btn btn-sm btn-danger deleteBtn mr-0" style=" padding: 0px 5px !important; font-size: 13px !important; width:55px">Delete</button>`;
        //   }
          
        // },

        {
          width: '18px',
          class: 'text-center',
          "orderable": false,
          title: '<input class="form-check-input dscbAllDelete" type="checkbox" value="" id="flexCheckDefault">',
          render: (data: any, type: any, row: any) => {
            return '<input class="form-check-input chInput dscb1Delete" id="' + row.id + '" type="checkbox">';
          }
        },
     
      ],
      responsive: true,
      select: true,
      rowCallback: (row: Node, data: any[] | Object) => {
       

        $(row).find(".dscb1Delete").click(function (e) {
          that.onCheckDelete(e, data,row);
        });

        return row;
      }
    });
  }



   onCheckDelete(e:any, data:any,row:any){
    let obj: any = {
      scheduleNo: data.scheduleNo,
      doctorNo: data.doctorNo,
      shiftNo: data.shiftNo,
      scheduleDt: data.scheduleDT,
    }
    if (e.target.checked) {
     // row.select();
      //this.drScheduleGridObj.rows(row).select()

      this.deletObjList.push(obj);
    } else {
      const index = this.deletObjList.findIndex(item => item.scheduleNo == data.scheduleNo);

      if (index > -1) {

        this.deletObjList.splice(index, 1);
      }
    }
   }
  
  //========Check for delete all===========
  onDeleteSelectedSchedule() {

    if (this.deletObjList.length > 0) {


       const initialState = { title: "Do you want to Delete?" };
       this.bsModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, class: 'modal-sm' });
       this.bsModalRef.content.onClose.subscribe((result:any) => {
     
           if (result) {
 
             this.doctorScheduleService.deleteSchedules(this.deletObjList).subscribe(
              {
               next:(resArr) => {

                for(let res of resArr){

                  if(res.info.success){
                     this.deletObjList = [];
                    this.toastr.success(res.data +"::"+res.info.message);
                    this.doctorScheduleModel = null;
  
                    this.drScheduleGridObj.draw();
  
                    $(".dscbAllDelete").prop("checked", false);
       
                  }else{
                    this.toastr.warning(res.info.message);
                  }
      
                }
                
                 }, error:(error) => {
        
                  this.toastr.warning(error)
               }
        
               });
           }


          })
    
      }
   }

  allCheckboxAction() {
    let that = this;
    $('.dscbAllDelete').click(
      function (e: any) {
        // console.log(e.target.checked);
        if (e.target.checked) {
          if (that.scheduleList.length > 0) {
            that.deletObjList = [];
            $(".dscb1Delete").prop("checked", true);
            that.scheduleList.forEach(data => {
              let obj: any = {
                scheduleNo: data.scheduleNo,
                doctorNo: data.doctorNo,
                shiftNo: data.shiftNo,
                scheduleDt: data.scheduleDT,
                 }
              that.deletObjList.push(obj);
            });
          } else {
            $(".dscbAllDelete").prop("checked", false);
          }
        } else {
          that.deletObjList = [];
          $(".dscb1Delete").prop("checked", false);
        }
        // console.log(that.deletObjList);
      }
    );
  }
  onSingleDeleteBtn(rowData: any): void {
    // let scheduledt = new Date(rowData.empscheduleDt);
    // console.log('scheduledt', rowData);


    if (rowData.empscheduleNo == null) {
      this.toastr.warning("No Record is selected to be delete.");
    } else {
      const initialState = { title: "Do you want to Delete?" };
     // this.doctbsModalRef = this.modalService.show(ConfirmationDialogComponent,{initialState,class:'modal-md'});
      this.bsModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, class: 'modal-sm' });
      this.bsModalRef.content.onClose.subscribe((result:any) => {
          let searchObject = {
            doctorNo: rowData.doctorNo,
            empScheduleNo: rowData.empscheduleNo,
            shiftDetailNo: rowData.shiftdtlNo,
            appointDate: moment(rowData.empscheduleDt).format('YYYY-MM-DD'), //scheduledt
          };
          if (result) {

            this.doctorScheduleService.deleteSchedules(searchObject).subscribe((res:any) => {
                if (res.success) {
                  this.toastr.success(res.message);
                } else {
                  this.toastr.warning(res.message);
                }
                this.drScheduleGridObj.draw();
              }, err => {
                console.error("delete err: ", err);
              });
          }



        });
    }
  }
  changeTypeaheadLoading(e: any): void {
    // if (this.selectedDoctor.length == 0) {
    //   this.selectedDoctor = null;
    // }
    this.typeaheadLoading = e;
  }

  selectDoctor(result: any): void {
    this.selectedDoctorNo = result.item.id;
    this.searchObject.doctorId = result.item.id;

    this.doctorScheduleModel = result.item;

    // console.log("result",result)

    this.drScheduleGridObj.draw();
  }
  
  typeaheadNoResults(e: any): void {
    this.noResult = e;
  }

  initiateDoctorData(): any {

     return this.drDatasource = new Observable((observer: Subscriber<any>) => {
      observer.next(this.selectedDoctor);
    }).pipe(mergeMap((token: string) => this.searchDoctor(token)))
   
  }

  searchDoctor(token: string): Observable<any[]> {

    let searchObj = {"doctorName": token,"doctorId":token };
      
    return this.doctorService.findDoctorByCodeOrName(searchObj);
  }
  
  onCLickRemoveDr() {
    let result = {
      "item": {
        "doctorNo": 0,
        "doctorId": ""
      }
    }
    this.selectedDoctor = "";
    this.selectDoctor(result);
  }

  getYearsList() {
    for (let index = 0; index < 10; index++) {
      if(this.selectedYear){
        this.yearList.push(+this.selectedYear+ index);
      }
    
    }
  }
  onChangeYear() {
    this.deletObjList = [];
    if(!this.validation()){ this.toastr.warning("Please select a doctor"); return;}
    this.searchObject.selectedYear = this.selectedYear;
    // this.doctorScheduleModel = null;
    this.drScheduleGridObj.draw();
  }
  onChangeMonth() {
    this.deletObjList = [];
    if(!this.validation()){   this.toastr.warning("Please select a doctor");return;}
    this.searchObject.selectedMonth = this.selectedMonth;
    // this.doctorScheduleModel = null;
    this.drScheduleGridObj.draw();
  }

  onChangeShift() {
    this.deletObjList = [];
    if(!this.validation()){   this.toastr.warning("Please select a doctor");return;}
    this.searchObject.selectedShift = this.selectedShift;
    // this.doctorScheduleModel = null;
    this.drScheduleGridObj.draw();
  }
  clearFilterDate() {
    this.deletObjList = [];
    this.searchObject.date = null;
    this.selectedDate = null;
    // this.doctorScheduleModel = null;
    this.drScheduleGridObj.draw();
  }

  searchByDate() {
    this.deletObjList = [];
    if(!this.validation()){   this.toastr.warning("Please select a doctor");return;}
    this.searchObject.date = moment(this.selectedDate).format("YYYY-MM-DD");
    this.drScheduleGridObj.draw();
  }

  private validation():boolean{

    if(this.searchObject && this.searchObject.doctorId){
      return true;
    }
        return false;
  }

  

}
