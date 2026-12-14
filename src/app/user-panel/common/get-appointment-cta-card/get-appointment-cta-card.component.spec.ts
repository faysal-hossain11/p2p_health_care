import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GetAppointmentCtaCardComponent } from './get-appointment-cta-card.component';

describe('GetAppointmentCtaCardComponent', () => {
  let component: GetAppointmentCtaCardComponent;
  let fixture: ComponentFixture<GetAppointmentCtaCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GetAppointmentCtaCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GetAppointmentCtaCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
