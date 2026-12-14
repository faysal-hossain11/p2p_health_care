import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-left-sidebar',
  templateUrl: './left-sidebar.component.html',
  styleUrls: ['./left-sidebar.component.css']
})
export class LeftSidebarComponent implements OnInit, OnChanges {
  @Input() isToggle: boolean | undefined | null;

  constructor() {}

  ngOnChanges(changes: SimpleChanges): void {
    if(changes['isToggle'].currentValue == null || changes['isToggle'].currentValue == undefined){
      this.isToggle = false
    }
    // console.log("changes", changes['isToggle'].currentValue)
  }

  ngOnInit(): void {

  }

}
