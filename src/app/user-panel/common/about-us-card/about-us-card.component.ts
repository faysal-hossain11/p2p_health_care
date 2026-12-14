import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-about-us-card',
  templateUrl: './about-us-card.component.html',
  styleUrl: './about-us-card.component.css'
})
export class AboutUsCardComponent {
  @Input() title = '';
  @Input() description = '';
  @Input() icon = 'bi-shield-check';
  @Input() image = '';
}
