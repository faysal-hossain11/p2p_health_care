import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-quick-link-card',
  templateUrl: './quick-link-card.component.html',
  styleUrl: './quick-link-card.component.css'
})
export class QuickLinkCardComponent {
  @Input() data: any;
}
