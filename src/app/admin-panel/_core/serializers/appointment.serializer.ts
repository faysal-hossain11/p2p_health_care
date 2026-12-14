import { AppointmentModel } from "../models/appointment.model";

export class AppointmentSerializers {
    fromJson(json: any): AppointmentModel {
        const appointment = new AppointmentModel();

        appointment.patientName = json.name;
        appointment.age = json.age;
        appointment.gender = json.gender;
        appointment.email = json.email;
        appointment.mobile = json.mobile;
        appointment.department = json.department;
        appointment.doctorNo = json.doctor;
        appointment.address = json.address;
        appointment.appointAgeYear = json.yy;
        appointment.appointAgeMonth = json.mm;
        appointment.appointAgeDay = json.dd;
        appointment.dob = json.dob;
        appointment.approxVisitDateTime = json.date;
        appointment.appointTime = json.timeRange;
        appointment.shift = json.time.shiftName;
        appointment.scheduleNo=json.time.scheduleNo;
        appointment.appointVisitTime = json.vtime;


        return appointment;
    }

    toJson(appointment: AppointmentModel): any {
        return {
            name: appointment.patientName,
            age: appointment.age,
            gender: appointment.gender,
            email: appointment.email,
            mobile: appointment.mobile,
            department: appointment.department,
            doctor: appointment.doctorNo,
            address: appointment.address,
            yy:  appointment.appointAgeYear ,
            mm: appointment.appointAgeMonth ,
            dd:appointment.appointAgeDay ,
            dob:appointment.dob,
            date:appointment.approxVisitDateTime,
            timeRange: appointment.appointTime,
            shiftName: appointment.shift,
            scheduleNo: appointment.scheduleNo,
            vtime: appointment.appointVisitTime
            
        };
    }
}