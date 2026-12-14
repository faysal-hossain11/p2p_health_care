import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-corporate-card',
  templateUrl: './corporate-card.component.html',
  styleUrl: './corporate-card.component.css'
})
export class CorporateCardComponent {
  @Input() title = '';
  @Input() description = '';
  @Input() icon = 'bi-heart-pulse';
  @Input() featured = false;
  @Input() mediaCard = false;
}
