import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-our-objectives',
  templateUrl: './our-objectives.component.html',
  styleUrl: './our-objectives.component.css'
})
export class OurObjectivesComponent {
   @Input('data') data:any; 
}
