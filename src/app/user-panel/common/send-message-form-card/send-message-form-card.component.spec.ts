import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SendMessageFormCardComponent } from './send-message-form-card.component';

describe('SendMessageFormCardComponent', () => {
  let component: SendMessageFormCardComponent;
  let fixture: ComponentFixture<SendMessageFormCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SendMessageFormCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SendMessageFormCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
