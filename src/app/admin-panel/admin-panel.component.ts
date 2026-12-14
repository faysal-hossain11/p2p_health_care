import { DOCUMENT } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';

@Component({
  selector: 'app-admin-panel',
  templateUrl: './admin-panel.component.html',
  styleUrl: './admin-panel.component.css',
})
export class AdminPanelComponent implements OnInit, OnDestroy {
  isToggle!: boolean;

  constructor(
    @Inject(DOCUMENT) private document: Document,
  ) {}

  ngOnInit(): void {
    this.document.body.classList.add('dashboard');
  }

  sidebarToggle(val:any){
    this.isToggle = val;
  }

  ngOnDestroy(): void {
    this.document.body.classList.remove('dashboard');
  }

}
