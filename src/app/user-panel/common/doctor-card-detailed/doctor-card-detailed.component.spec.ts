import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DoctorCardDetailedComponent } from './doctor-card-detailed.component';

describe('DoctorCardDetailedComponent', () => {
  let component: DoctorCardDetailedComponent;
  let fixture: ComponentFixture<DoctorCardDetailedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DoctorCardDetailedComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DoctorCardDetailedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
