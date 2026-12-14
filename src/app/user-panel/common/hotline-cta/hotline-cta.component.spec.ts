import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HotlineCtaComponent } from './hotline-cta.component';

describe('HotlineCtaComponent', () => {
  let component: HotlineCtaComponent;
  let fixture: ComponentFixture<HotlineCtaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HotlineCtaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HotlineCtaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
