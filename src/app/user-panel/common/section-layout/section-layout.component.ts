import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-section-layout',
  templateUrl: './section-layout.component.html',
  styleUrl: './section-layout.component.css'
})
export class SectionLayoutComponent {
  @Input() title: string | undefined;
  @Input() subtitle: string | undefined;
  @Input() btnTitle: string | undefined;
  @Input() btnRoute: string | undefined;
  @Input() applyGlassBgEffect: boolean = true;
}
