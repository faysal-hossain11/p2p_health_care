import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-test-booking-card',
  templateUrl: './test-booking-card.component.html',
  styleUrl: './test-booking-card.component.css'
})
export class TestBookingCardComponent {
  @Input() test: any;
  @Input() added = false;
  @Output() add = new EventEmitter<any>();
  @Output() remove = new EventEmitter<any>();

  toggleSelection(): void {
    (this.added ? this.remove : this.add).emit(this.test);
  }

  onCardKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.toggleSelection();
    }
  }
}
