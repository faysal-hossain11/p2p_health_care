import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-job-item',
  templateUrl: './job-item.component.html',
  styleUrls: ['./job-item.component.css']
})
export class JobItemComponent implements OnInit {
  @Input() job:any;
  
  constructor() { }

  ngOnInit(): void {
  }

}
