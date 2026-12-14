import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AboutUsLinkCtaComponent } from './about-us-link-cta.component';

describe('AboutUsLinkCtaComponent', () => {
  let component: AboutUsLinkCtaComponent;
  let fixture: ComponentFixture<AboutUsLinkCtaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AboutUsLinkCtaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AboutUsLinkCtaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
