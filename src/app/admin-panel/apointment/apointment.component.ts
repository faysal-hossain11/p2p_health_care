import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import moment from 'moment';
import { CustomizeCookieService } from '../../service/customize-cookie.service';
import { AppointmentService } from '../../service/appointment.service';
import { DoctorService } from '../_core/service/doctor.service';
import { NgZone } from '@angular/core';

import 'datatables.net';
import $ from 'jquery';


@Component({
  selector: 'app-apointment',
  templateUrl: './apointment.component.html',
  styleUrls: ['./apointment.component.css']
})
export class ApointmentComponent implements OnInit {
  doctorList: any = [];
  selectedDate: string = moment().format('YYYY-MM-DD');

  //appointTable: any;
  accessToken: any;
  appointTablelist: any;
  appointTableGridObj: any;
  appointTableObj: any;
  dataParam: any = {};
  @ViewChild('appointTable') appointTable!: ElementRef<HTMLInputElement>;
  @ViewChild('datePicker') datePicker!: ElementRef;

  constructor(
    private cookie: CustomizeCookieService,
    private appointmentService: AppointmentService,
    private doctorService: DoctorService,
    private zone: NgZone,
  ) { }

  ngOnInit(): void {
    this.accessToken = this.cookie.get('accessToken');
    this.findDocList();


  }
  ngAfterViewInit(): void {
    this.zone.run(() => {
      this.appointTableGrid();


    });



  }

  // filterByDate() {
  //   console.log('filterByDate method called');
  //   this.selectedDate = (<HTMLInputElement>document.getElementById('datePicker')).value;
  //   console.log('Selected Date:', this.selectedDate);

  //   // Validate if a valid date is entered
  //   if (moment(this.selectedDate, 'YYYY-MM-DD', true).isValid()) {
  //       // Convert the selected date to the required format (if needed)
  //       const formattedDate = moment(this.selectedDate).format('YYYY-MM-DD');
  //       console.log('Formatted Date:', formattedDate);

  //       // Use DataTable API to set a column filter for approxVisitDateTime
  //       this.appointTableObj.column('approxVisitDateTime:name').search(formattedDate).draw();

  //       // Modify the DataTable's data source to include only rows for the selected date
  //       const filteredData = this.appointTableObj.rows().data().filter((row: any) => moment(row.approxVisitDateTime).format('YYYY-MM-DD') === formattedDate);
  //       this.appointTableObj.clear().rows.add(filteredData).draw();
  //   } else {
  //       // Handle invalid date input (you can show a message or take appropriate action)
  //       console.error('Invalid date entered');
  //   }
  // }


  appointTableGrid() {
    // $.fn.dataTable.ext.errMode = 'none';
    let that = this;
    this.appointTableGridObj = $(this.appointTable.nativeElement);

    this.appointTableObj = this.appointTableGridObj.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      bServerSide: true,
      processing: true,
      searchDelay: 500,
      dom: 'lBfrtip',
      buttons: [
        {
          extend: 'excel',
          text: '<i class="fa fa-file-excel-o">Excel</i>',
          titleAttr: 'Excel',
          className: 'export-btn',
          exportOptions: {
            orthogonal: 'excel',
            modifier: {
              order: 'current',
              page: 'all',
              selected: false,
            }
          },

        },
        {
          extend: 'print',
          text: '<i class="fa fa-file-excel-o">Print</i>',
          titleAttr: 'Print',
          className: 'export-btn',
          exportOptions: {
            orthogonal: 'print',
            modifier: {
              order: 'current',
              page: 'all',
              selected: false,
            }
          }

        },
      ],

      ajax: {
        type: 'GET',
        url: this.appointmentService.getAppointmentDataTableUrl(),
        data: function (sendData: any) {
          sendData.doctorNo =  that.selectedDoctorNo;
        },
        beforeSend: function (xhr: any) {
          xhr.setRequestHeader('x-access-token', that.accessToken);
          xhr.setRequestHeader('Content-Type', 'application/json');
          //xhr.setRequestHeader("contentType", "application/x-www-form-urlencoded");
          // xhr.setRequestHeader("XSRF-TOKEN",
          // $('input:hidden[name="__RequestVerificationToken"]').val());


        },

        dataSrc: function (response: any) {
          response.draw = response.obj.draw;
          response.recordsTotal = response.obj.recordsTotal;
          response.recordsFiltered = response.obj.recordsFiltered;
          // console.log("response.obj.data", response.obj.data)
          return response.obj.data;
        },
        error: function (request: any) {
          // console.log('request.responseText', request.responseText);
        }
      },
      // [ 1, "asc" ]
      'order': [[0, 'desc'], [1, "asc"], [2, "asc"]],
      //'order': [[0, 'desc']],
      columns: [
        {
          title: 'Date',
          data: 'approxVisitDateTime',
          name: 'approxVisitDateTime',
          'visible': false,
          render: (data: any) => {
            return moment(data).format('MMM DD, YYYY');
          }
        },
        {
          title: 'Patient Name',
          data: 'patientName',
          name: 'patientName'
        },
        {
          title: 'Appointment Slot',
          data: 'appointTime',
          name: 'appointTime'
        },
        {
          title: 'Appointment Shift',
          data: 'shift',
          name: 'shift'
        },
        // {
        //   title: 'id',
        //   data: 'id',
        //   name: 'id',
        //   'visible':false,  
        // },
        {
          title: 'Department',
          data: 'department',
          name: 'department',
          'visible': false,
        },
        {
          title: 'DoctorName',
          data: 'doctorNo',
          name: 'doctorNo',
          'visible': false,
          render: (data: any, type: any, row: any, meta: any) => {
            const doctor = this.doctorList.find((item: any) => item.id == data);
            // console.log('Doctor', doctor)
            return doctor.doctorName
          }
        },

        {
          title: 'Patient Visit Time',
          data: 'appointVisitTime',
          name: 'appointVisitTime',
          render: (data: string) => {
            if (data) {
              const time12HourFormat = moment(data, 'HH:mm').format('hh:mm A');
              return time12HourFormat;
            } else {
              return ''; // Handle null or undefined data
            }
          }
        },

        {
          title: 'Mobile',
          data: 'mobile',
          name: 'mobile',
          render: (data: any) => {
            if (data) {
              return '<a href="tel:' + data + '">' + data + '</a>';
            }
            return "";
          },
        },
        {
          title: 'Token No',
          data: 'appointToken',
          name: 'appointToken',
          'visible': true,
        },

        {
          title: 'Email',
          data: 'email',
          name: 'email',
          render: (data: any) => {
            if (data) {
              return '<a href="mailto:' + data + '">' + data + '</a>';
            }
            return "";
          },
        },

        {
          title: 'Address',
          data: 'address',
          name: 'address',
          'visible': false
        }
      ],

      rowGroup: {
        startRender: function (rows: any, group: any) {

          if (group == rows.data()[0].approxVisitDateTime) {
            return '<div> On Date :: ' + moment(new Date(group)).format(`MMM DD, YYYY`) + '</div>';
          }
          // if (group == rows.data()[0].approxVisitDateTime) {
          //   // Format the date for comparison
          //   const formattedGroup = moment(new Date(group)).format('YYYY-MM-DD');

          //   // Use the formatted date for filtering
          //   const formattedDate = moment(new Date(that.selectedDate)).format('YYYY-MM-DD');
          //   if (formattedGroup === formattedDate) {
          //     return '<div> On Date :: ' + moment(new Date(group)).format(`MMM DD, YYYY`) + '</div>';
          //   }
          // }
          if (group == rows.data()[0].department) {
            return '<div> Dept :: ' + rows.data()[0].department + '</div>';
          }
          else if (group == rows.data()[0].doctorNo) {
            const DocName = that.doctorList.find((item: any) => item.id == rows.data()[0].doctorNo);
            // console.log('DOOO', DocName);
            return '<div> Doctor Name :: ' + DocName.doctorName + '</div>';

          }
          // console.log('test', rows.data()[0]);

          return '<div></div>';

          // if(rows.data()[0].department){
          //   return '<div> Dept :: '+rows.data()[0].department+'</div>';
          // }

          // if (group === rows.data()[0].department) {

          //   return '<div> Dept</div>';
          //   // if (group === 1) {
          //   //   return '<div> Morning Shift</div>';
          //   // } else if (group === 2) {
          //   //   return '<div> Evening Shift</div>';
          //   // }
          // }
        },
        dataSrc: ['approxVisitDateTime', 'department', 'doctorNo']
      },
      responsive: true,
      select: true,
      rowCallback: (row: Node, data: any[] | Object) => {
        $('td', row).bind('click', () => {
          that.getSelectedItem(data);
        });
        return row;
      }
    });
  }

  getSelectedItem(getVal: any) {
    this.selectedAppointment = getVal;

  }

  selectedAppointment: any;


  selectedDoctorNo!: Number;
  onSelectedDoctor(event: any) {
//    console.log('Selected ID:', event); // will be the id (e.g., 2)
    this.selectedDoctorNo = event.id
    if(this.selectedDoctorNo){
      this.appointTableObj.draw();
    }
  }
onDoctorClear(){
    this.selectedDoctorNo;
    this.appointTableObj.draw();
}


  findDocList() {
    this.doctorService.findDoctorList({}).subscribe(
      res => {
        this.doctorList = res.data.rows ? res.data.rows : [];
      }
    )

  }

  docName: string = '';

  searchByDocName() {
    const searchTerm = this.docName?.toLowerCase().trim();

    if (!searchTerm) {
      this.appointTableObj.column(5).search('').draw();
      return;
    }



    //const keywords = searchTerm.split(/\s+/); // e.g. ["dr", "imran"]
    const keywords = searchTerm
      .replace(/\./g, '')           // remove dots
      .split(/\s+/)                 // split by space
      .map(k => k.toLowerCase());   // lowercase for comparison


    const matchedDoctors = this.doctorList.filter((doctor: any) => {
      const fullName = doctor.doctorName?.toLowerCase().replace(/\./g, '').trim();
      return keywords.every(keyword => fullName.includes(keyword));
    });


    // console.log("matchedDoctors", matchedDoctors)


    // Collect doctor IDs as strings
    const matchedDoctorIds = matchedDoctors.map((doc: any) => doc.doctorId.toString());

    if (matchedDoctorIds.length > 0) {

      const regexPattern = `^(${matchedDoctorIds.join('|')})$`;
      this.appointTableObj
        .column(5) // ✅ use the index instead
        .search(regexPattern, true, false)
        .draw();
    }
    else {
      this.appointTableObj
        .column(5)
        .search('^$', true, false)
        .draw();
    }

    // console.log("Filtered regexPattern:", regexPattern);
    // console.log("Filtered Doctors:", matchedDoctors);
  }


}
