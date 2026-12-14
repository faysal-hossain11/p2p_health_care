import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PageIntroModuleComponent } from './page-intro-module.component';

describe('PageIntroModuleComponent', () => {
  let component: PageIntroModuleComponent;
  let fixture: ComponentFixture<PageIntroModuleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PageIntroModuleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PageIntroModuleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
