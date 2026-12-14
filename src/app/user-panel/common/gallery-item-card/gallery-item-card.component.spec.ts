import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GalleryItemCardComponent } from './gallery-item-card.component';

describe('GalleryItemCardComponent', () => {
  let component: GalleryItemCardComponent;
  let fixture: ComponentFixture<GalleryItemCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GalleryItemCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GalleryItemCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
