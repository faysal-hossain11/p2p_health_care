import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-investigation-card',
  templateUrl: './investigation-card.component.html',
  styleUrl: './investigation-card.component.css'
})
export class InvestigationCardComponent {
  @Input() data: any;
}
