import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VisitUsCardComponent } from './visit-us-card.component';

describe('VisitUsCardComponent', () => {
  let component: VisitUsCardComponent;
  let fixture: ComponentFixture<VisitUsCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VisitUsCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VisitUsCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
