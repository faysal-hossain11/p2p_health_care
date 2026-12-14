import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceLinkCtaCardComponent } from './service-link-cta-card.component';

describe('ServiceLinkCtaCardComponent', () => {
  let component: ServiceLinkCtaCardComponent;
  let fixture: ComponentFixture<ServiceLinkCtaCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ServiceLinkCtaCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServiceLinkCtaCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
