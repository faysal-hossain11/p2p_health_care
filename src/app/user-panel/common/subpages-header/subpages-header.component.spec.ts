import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubpagesBannerComponent } from './subpages-header.component';

describe('SubpagesBannerComponent', () => {
  let component: SubpagesBannerComponent;
  let fixture: ComponentFixture<SubpagesBannerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SubpagesBannerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SubpagesBannerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
