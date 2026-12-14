import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuickLinkSectionComponent } from './quick-link-section.component';

describe('QuickLinkSectionComponent', () => {
  let component: QuickLinkSectionComponent;
  let fixture: ComponentFixture<QuickLinkSectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [QuickLinkSectionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QuickLinkSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
