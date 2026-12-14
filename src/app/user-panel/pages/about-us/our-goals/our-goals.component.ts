import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-our-goals',
  templateUrl: './our-goals.component.html',
  styleUrl: './our-goals.component.css'
})
export class OurGoalsComponent {
 @Input('data') data:any; 
}
