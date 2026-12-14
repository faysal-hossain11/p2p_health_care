import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SharedService {

  private jobDataSource = new BehaviorSubject<any>(null);
  currentJobData = this.jobDataSource.asObservable();

  constructor() { }

  newJobData(jobData:any){
    this.jobDataSource.next(jobData);
  }
}
