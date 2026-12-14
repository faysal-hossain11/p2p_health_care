import { Component, Input } from '@angular/core';

export interface DepartmentData {
  title: string;
  shortDescription: string;
  description: string;
  icon?: string;
  image?: string;
  link?: string;
  slug?: string;
}

@Component({
  selector: 'app-department-card',
  templateUrl: './department-card.component.html',
  styleUrl: './department-card.component.css'
})
export class DepartmentCardComponent {
  @Input() data?: DepartmentData;

  @Input() title?: string;
  @Input() shortDescription?: string;
  @Input() description?: string;
  @Input() icon?: string;
  @Input() image?: string;
  @Input() slug?: string;

  @Input() isSmallCard?: boolean = false;

  get displayTitle() { return this.title || this.data?.title || ''; }
  get displayshortDescription() { return this.shortDescription || this.data?.shortDescription || ''; }
  get displayIcon() { return this.icon || this.data?.icon || 'bi-box'; }
  get displayImage() { return this.image || this.data?.image || 'assets/images/departments/department-image.jpg'; }
  get displayLink() { return this.slug || this.data?.slug || ''; }
}
