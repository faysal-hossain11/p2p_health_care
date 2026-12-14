import { Component, Input } from '@angular/core';

export interface IntroData {
  label?: string;
  labelIcon?: string;
  title?: string;
  subtitle?: string;
  linkTitle?: string;
  link?: string;
}

@Component({
  selector: 'app-page-intro-module',
  templateUrl: './page-intro-module.component.html',
  styleUrl: './page-intro-module.component.css'
})
export class PageIntroModuleComponent {
  // Option A: The Combined Object
  @Input() intro!: IntroData;

  // Option B: Individual Properties
  @Input() label?: string;
  @Input() labelIcon?: string;
  @Input() title?: string;
  @Input() subtitle?: string;

  @Input() linkTitle?: string;
  @Input() link?: string;
  
  @Input() alignment: 'left' | 'center' | 'right' = 'left';
  
  @Input() badgeColor?: string = '';

  // Helper methods to decide which value to show
  get displayLabel() { return this.label || this.intro?.label; }
  get displayLabelIcon() { return this.labelIcon || this.intro?.labelIcon; }
  get displayTitle() { return this.title || this.intro?.title; }
  get displaySubtitle() { return this.subtitle || this.intro?.subtitle; }
  get displayLinkTitle() { return this.linkTitle || this.intro?.linkTitle; }
  get displayLink() { return this.link || this.intro?.link; }
}
