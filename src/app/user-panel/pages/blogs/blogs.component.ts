import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CompanyInfoService } from '../../services/companyInfo.service';
import { SeoService } from '../../services/seo.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-blogs',
  templateUrl: './blogs.component.html',
  styleUrl: './blogs.component.css'
})

export class BlogsComponent implements OnInit {

  blogsData: any;
  blogsList: any[] = [];
  searchText: string = "";
  selected_cat: any = 0;
  categories: any[] = [];
  dateSortList: any[] = [
    { id: 0, title: 'Sort By' },
    { id: 1, title: 'New to Old' },
    { id: 2, title: 'Old to New' },
  ];
  videoCount: number = 0;
  selected_order: number = 0;

  selectedVideoUrl: string | null = null;
  selectedVideoType: 'youtube' | 'video' | null = null;

  @ViewChild('bigPlayer') bigPlayerRef!: ElementRef;

  constructor(
    private companyInfoService: CompanyInfoService,
    private seo: SeoService,
  ) { }

  ngOnInit(): void {
    this.seo.updateMetaTags({
      title: 'P2P Healthcare Blogs',
      description: 'Explore insightful articles and engaging content...',
      image: 'assets/images/departments/department-image.jpg'
    });

    this.getBlogsList();
  }

  getBlogsList() {
    this.companyInfoService.getBlogsList().subscribe((res: any) => {
      if (res) {
        this.blogsList = res?.data?.rows ?? [];
        this.blogsData = this.blogsList.map((item: any) => ({
          ...item,
          hasVideo: item.mediaType === 'video'
        }));
        // console.log("total blogs", this.blogsData);

        this.videoCount = this.blogsData.filter((b: any) => b.hasVideo).length;
      }
    });
  }


  extractCategories() {
    const uniqueCats = this.blogsList.reduce((acc: any[], item: any) => {
      if (!acc.find(c => c.id === item.category_id)) {
        acc.push({
          id: item.category_id,
          name: item.category
        });
      }
      return acc;
    }, []);

    this.categories = [
      { id: 0, name: 'All Categories' },
      ...uniqueCats
    ];
  }

  // handlePlayVideo(videoUrl: string) {
  //   const videoId = videoUrl.split('v=')[1]?.split('&')[0];
  //   this.selectedVideoUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  // }

  // closeVideo() {
  //   this.selectedVideoUrl = null;
  // }

  handlePlayVideo(videoLink: string) {
    if (!videoLink) return;

    if (this.isYoutubeLink(videoLink)) {
      const videoId = this.extractYoutubeId(videoLink);
      if (!videoId) return;
      this.selectedVideoUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
      this.selectedVideoType = 'youtube';
    } else {
      // local mp4 filename -> backend stream endpoint
      this.selectedVideoUrl = this.companyInfoService.playVideoById({ videoName: videoLink });
      this.selectedVideoType = 'video';
    }

    // Scroll to the big player after Angular renders it
    setTimeout(() => {
      this.bigPlayerRef?.nativeElement?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  }

  private isYoutubeLink(link: string): boolean {
    return link.includes('youtube.com') || link.includes('youtu.be');
  }

  private extractYoutubeId(url: string): string | null {
    // handles youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID
    const patterns = [
      /(?:youtube\.com\/watch\?v=)([^&]+)/,
      /(?:youtu\.be\/)([^?&]+)/,
      /(?:youtube\.com\/embed\/)([^?&]+)/,
    ];
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  }

  closeVideo() {
    this.selectedVideoUrl = null;
    this.selectedVideoType = null;
  }

}
