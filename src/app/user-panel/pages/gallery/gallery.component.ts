import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { GalleryService, GalleryListResponse } from '../../services/gallery.service';
import { CompanyInfoService } from '../../services/companyInfo.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

interface GalleryItem {
	imageSrc: string;
	altText: string;
	title: string;
	activeStatus: number;
}

declare var lightbox: any;

@Component({
	selector: 'app-gallery',
	templateUrl: './gallery.component.html',
	styleUrl: './gallery.component.css'
})
export class GalleryComponent implements OnInit, AfterViewInit{

	galleryList: any;
	videoGallery: any;
	photoGallery: any;

	// --- naya state: video play korar jonno modal ---
	isModalOpen = false;
	selectedItem: any = null;
	selectedEmbedUrl: SafeResourceUrl | null = null;
	selectedVideoUrl: SafeResourceUrl | null = null;

	constructor(
		private companyInfoService: CompanyInfoService,
		private sanitizer: DomSanitizer,
	) { }

	ngOnInit(): void {
		this.getGalleryList();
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

	getGalleryList() {
		this.companyInfoService.getGalleryList().subscribe((res: any) => {
			this.galleryList = res?.rows;
			this.videoGallery = this.galleryList.filter((item: any) => item.mediaType?.toLowerCase() === 'video');
			this.photoGallery = this.galleryList.filter((item: any) => item.mediaType?.toLowerCase() === 'photo');
		});
	}

	// --- click korle eta call hobe (youtube ba direct video, dutar jonno i) ---
	openVideo(item: any): void {
		this.selectedItem = item;

		if (item.isYoutube) {
			this.selectedEmbedUrl = this.getYoutubeEmbedUrl(item.video);
			this.selectedVideoUrl = null;
		} else {
			this.selectedVideoUrl = this.getVideoUrl(item.video);
			this.selectedEmbedUrl = null;
		}

		this.isModalOpen = true;
	}

	closeVideo(): void {
		this.isModalOpen = false;
		this.selectedItem = null;
		this.selectedEmbedUrl = null;
		this.selectedVideoUrl = null;
	}

	getVideoUrl(videoName: string): SafeResourceUrl {
		const url = this.companyInfoService.playVideoById({ videoName });
		return this.sanitizer.bypassSecurityTrustResourceUrl(url);
	}

	// --- youtube embed url (autoplay soho) ---
	getYoutubeEmbedUrl(url: string): SafeResourceUrl {
		const videoId = this.extractYoutubeId(url);
		const embed = videoId
			? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`
			: '';
		return this.sanitizer.bypassSecurityTrustResourceUrl(embed);
	}

	private extractYoutubeId(url: string): string | null {
		const patterns = [
			/(?:youtube\.com\/watch\?v=)([^&]+)/,
			/(?:youtu\.be\/)([^?&]+)/,
			/(?:youtube\.com\/embed\/)([^?&]+)/
		];
		for (const pattern of patterns) {
			const match = url?.match(pattern);
			if (match) return match[1];
		}
		return null;
	}

	getYoutubeThumbnail(videoUrl: string): string {
		const videoId = this.extractYoutubeId(videoUrl);
		return videoId
			? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
			: 'assets/images/video-blog-default.jpg';
	}

	playPreview(event: Event) {
		const video = event.target as HTMLVideoElement;
		video.play();
	}

	pausePreview(event: Event) {
		const video = event.target as HTMLVideoElement;
		video.pause();
		video.currentTime = 0;
	}

}
