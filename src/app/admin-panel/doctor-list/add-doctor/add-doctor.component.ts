import { Component, OnInit, ViewChild } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { TabsetComponent } from 'ngx-bootstrap/tabs';
import { SweetToastService } from '../../_core/service/sweet-toast.service';
import { Subject } from 'rxjs';
import { DoctorService } from '../../_core/service/doctor.service';


@Component({
  selector: 'app-add-doctor',
  templateUrl: './add-doctor.component.html',
  styleUrls: ['./add-doctor.component.css']
})
export class AddDoctorComponent implements OnInit {
  
  @ViewChild('tabset') tabset: TabsetComponent | undefined;

  onClose!: Subject<boolean>;
  token: string | undefined;
  selectedDoctor: any;

  isEdit: boolean = false;

  // tab
  tabs: any[] = [
    { title: 'Doctor basic', content: 'DoctorBasic', initiated: true, active: true }
  ];

  constructor(
    private toastr: SweetToastService,
    public doctbsModalRef: BsModalRef,
    private doctorService: DoctorService
    
  ) { }

  ngOnInit(): void {
    
    this.onClose = new Subject();

    if (this.token && this.token == 'E') {
      this.isEdit = true;
      const tabObj = { title: 'Doctor details', content: 'Doctordetails', initiated: true };
      const tabObj1 = { title: 'Working hours', content: 'workingHours', initiated: true };
      const tabObj2 = { title: 'Prepapre Schedule', content: 'prepapreSchedule', initiated: true };
      
      this.tabs.push(tabObj);
      // this.tabs.push(tabObj1);
      this.tabs.push(tabObj2);
    }

  }
  
 

  onSelect(data: any): void {
    // console.log('Selected Tabset tabs:', data);

  }

  basicOutputHandle(e: any) {
    this.onClose.next(true);
  }

}
