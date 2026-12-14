import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobCircularCardComponent } from './job-circular-card.component';

describe('JobCircularCardComponent', () => {
  let component: JobCircularCardComponent;
  let fixture: ComponentFixture<JobCircularCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [JobCircularCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobCircularCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
