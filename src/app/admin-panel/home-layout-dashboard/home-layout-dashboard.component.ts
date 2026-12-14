import { DOCUMENT } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';

@Component({
  selector: 'app-home-layout-dashboard',
  templateUrl: './home-layout-dashboard.component.html',
  styleUrls: ['./home-layout-dashboard.component.css']
})
export class HomeLayoutDashboardComponent implements OnInit, OnDestroy {
  isToggle!: boolean;

  constructor(
    @Inject(DOCUMENT) private document: Document,
  ) { }

  ngOnInit(): void {
    this.document.body.classList.add('dashboard');
  }

  sidebarToggle(val: any) {
    this.isToggle = val;
  }

  ngOnDestroy(): void {
    this.document.body.classList.remove('dashboard');
  }

}
