import { Component, Input } from '@angular/core';
import { GalleryListResponse, GalleryService } from '../../../services/gallery.service';

interface GalleryItem {
  imageSrc: string;
  altText: string;
  title: string;
  activeStatus: number;
}

declare var lightbox: any;

@Component({
  selector: 'app-gallery-section',
  templateUrl: './gallery-section.component.html',
  styleUrl: './gallery-section.component.css'
})
export class GallerySectionComponent {

  @Input() photoGallery: any;
  public galleryItems: GalleryItem[] = [];
	public loading = false;
	public errorMessage = '';



  constructor(private galleryService: GalleryService) {}
  
    ngOnInit(): void {
      this.loading = true;
      this.errorMessage = '';
  
      this.galleryService.getGalleryList().subscribe({
        next: (res: GalleryListResponse) => {
          // console.log('[GalleryComponent] gallery-list response:', res);
  
          const rows = res?.data?.rows ?? res?.obj?.data ?? [];
          // console.log('[GalleryComponent] parsed rows count:', rows?.length ?? 0);
  
          this.galleryItems = (rows || [])
            .slice(0, 6)
            .filter((r: any) => {
              const hasPhoto = !!r?.photo;
              // if (!hasPhoto) console.log('[GalleryComponent] row missing photo:', r);
              return hasPhoto;
            })
            .map((r: any) => ({
              imageSrc: r.photo,
              altText: r.mediaTitle ?? 'Gallery image',
              title: r.mediaTitle ?? 'Gallery image',
              activeStatus: r.activeStatus ?? 1
            }));
  
          // console.log('[GalleryComponent] mapped galleryItems count:', this.galleryItems.length);
          this.loading = false;
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage = 'Failed to load gallery.';
          console.error('[GalleryComponent] gallery-list API error:', err);
        }
      });
    }



  ngAfterViewInit() {
    // Configure Lightbox options programmatically
    lightbox.option({
    'resizeDuration': 200,
    'wrapAround': true,
    'albumLabel': "Image %1 of %2"
    });
  }

  ngOnDestroy() {
		// Use the destroy method for cleanup in SPAs to unbind events [5]
		if (typeof lightbox !== 'undefined') {
		lightbox.destroy();
		}
	}
}