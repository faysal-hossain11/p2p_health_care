import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { BlogsService } from '../../../admin-panel/_core/service/blogs.service';

@Component({
  selector: 'app-blog-video-card',
  templateUrl: './blog-video-card.component.html',
  styleUrl: './blog-video-card.component.css'
})
export class BlogVideoCardComponent {

  @Input() blog!: any;
  @Output() playVideo = new EventEmitter<string>();

  @ViewChild('cardVideo') cardVideoRef!: ElementRef<HTMLVideoElement>;

  constructor(
    private sanitizer: DomSanitizer,
    private blogsService: BlogsService
  ) { }

  ngOnInit(): void {
    // console.log('video', this.blog);
  }

  get isYoutube(): boolean {
    const link = this.blog?.video || '';
    return link.includes('youtube.com') || link.includes('youtu.be');
  }

  get videoThumbnailUrl(): SafeResourceUrl | null {
    const rawUrl = this.blogsService.playVideoById({
      videoName: this.blog?.video
    });

    return this.sanitizer.bypassSecurityTrustResourceUrl(rawUrl);
  }

  get youtubeThumbnailUrl(): string {
    const videoId = this.extractYoutubeId(this.blog?.video || '');

    return videoId
      ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
      : 'assets/images/video-blog-default.jpg';
  }

  private extractYoutubeId(url: string): string | null {

    const patterns = [
      /(?:youtube\.com\/watch\?v=)([^&]+)/,
      /(?:youtu\.be\/)([^?&]+)/,
      /(?:youtube\.com\/embed\/)([^?&]+)/
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);

      if (match) {
        return match[1];
      }
    }

    return null;
  }

  
  onCardClick(): void {
    // Pause the card's preview video (if self-hosted)
    if (this.cardVideoRef?.nativeElement) {
      const video = this.cardVideoRef.nativeElement;
      video.pause();
      video.currentTime = 0;
    }

    // Emit to parent to play in the big player
    this.playVideo.emit(this.blog.video);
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
