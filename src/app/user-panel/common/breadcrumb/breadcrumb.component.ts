import { Component, Input } from '@angular/core';

export interface BreadcrumbLink {
  label: string;
  link: string;
}

@Component({
  selector: 'app-breadcrumb',
  templateUrl: './breadcrumb.component.html',
  styleUrl: './breadcrumb.component.css'
})
export class BreadcrumbComponent {
  @Input() currentPage = '';
  /** Optional links shown between "Home" and the current page. */
  @Input() parents: BreadcrumbLink[] = [];
}
