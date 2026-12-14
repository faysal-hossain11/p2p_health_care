import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DoctorCardMiniComponent } from './doctor-card-mini.component';

describe('DoctorCardMiniComponent', () => {
  let component: DoctorCardMiniComponent;
  let fixture: ComponentFixture<DoctorCardMiniComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DoctorCardMiniComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DoctorCardMiniComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
