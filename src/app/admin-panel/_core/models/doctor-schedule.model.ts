
export class DoctorScheduleModel  {

      // doctorNo:number | undefined
      // avgDurationMin: number | undefined;
      // avgLoadPerDay: number | undefined;
      // blockLoad: number | undefined;
      // etime: Date | undefined;
      // stime: Date | undefined;
      // startDate: Date | undefined;
      // endDate:Date | undefined;
      // shiftNo:number = 1;
      // dateRangeArr: any[] = [];
      // activeStatus:1 | undefined;


      doctorNo!: number;
      avgDurationMin!: number;
      avgLoadPerDay!: number;
      blockLoad!: number;
      etime!: Date;
      stime!: Date;
      startDate!: Date;
      endDate!: Date;
      shiftNo:number = 1;
      dateRangeArr: any[] = [];
      activeStatus!: 1;
}