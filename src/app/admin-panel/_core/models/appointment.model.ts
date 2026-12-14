import { Time } from "@angular/common";
import { Resource } from "./resource.model";

export class AppointmentModel extends Resource{
    // id: number;
    patientName!: string;
    age!: number;
    gender!: string;
    email!: string;
    dob!: Date;
    mobile!: number;
    department!: string;
    doctorName!: string;
    doctorNo!: string;
    address!: string;
    appointAgeYear!: number;
    appointAgeMonth!: number;
    appointAgeDay!: number;
    approxVisitDateTime!: Date;
    appointTime: any;
    shift!: string;
    scheduleNo!: number;
    appointVisitTime!: string;
  };

