import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuickLinkCardComponent } from './quick-link-card.component';

describe('QuickLinkCardComponent', () => {
  let component: QuickLinkCardComponent;
  let fixture: ComponentFixture<QuickLinkCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [QuickLinkCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QuickLinkCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
