import { Component, HostListener, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Subscription, distinctUntilChanged, map, switchMap, tap } from 'rxjs';
import { CompanyInfoService } from '../../services/companyInfo.service';
import { SeoService } from '../../services/seo.service';

@Component({
  selector: 'app-blog-details',
  templateUrl: './blog-details.component.html',
  styleUrl: './blog-details.component.css'
})
export class BlogDetailsComponent implements OnInit, OnDestroy {

  blog: any = null;
  loading = true;
  notFound = false;

  relatedBlogs: any[] = [];
  recentBlogs: any[] = [];

  readingTime = 1;
  readProgress = 0;
  linkCopied = false;

  videoUrl: string | null = null;
  videoType: 'youtube' | 'video' | null = null;

  private subs = new Subscription();
  private allBlogs: any[] | null = null;
  private isBrowser: boolean;

  constructor(
    private route: ActivatedRoute,
    private companyInfoService: CompanyInfoService,
    private seo: SeoService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    // react to slug changes (e.g. clicking a related article on this same page)
    this.subs.add(
      this.route.paramMap.pipe(
        map(p => p.get('slug') || ''),
        distinctUntilChanged(),
        tap(() => this.resetState()),
        switchMap(slug => this.companyInfoService.getBlogBySlug(slug))
      ).subscribe({
        next: (data: any) => {
          this.loading = false;
          if (!data) {
            this.notFound = true;
            this.seo.updateMetaTags({ title: 'Article not found | P2P Healthcare', description: '', image: '' });
            return;
          }
          this.setBlog(data);
        },
        error: () => {
          this.loading = false;
          this.notFound = true;
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  // ---------- data ----------

  private resetState(): void {
    this.loading = true;
    this.notFound = false;
    this.blog = null;
    this.videoUrl = null;
    this.videoType = null;
    this.readProgress = 0;
    if (this.isBrowser) window.scrollTo({ top: 0, behavior: 'auto' });
  }

  private setBlog(data: any): void {
    this.blog = data;
    this.readingTime = this.calcReadingTime(`${data.shortDesc || ''} ${data.description || ''}`);
    this.setupVideo();

    this.seo.updateMetaTags({
      title: `${data.metaTitle || data.blogTitle} | P2P Healthcare`,
      description: data.metaDescription || data.shortDesc || '',
      image: data.photo || 'assets/images/headers/health-blog-hero.jpg'
    });

    this.loadSideLists();
  }

  private loadSideLists(): void {
    const apply = (list: any[]) => {
      const others = list.filter(b => b.slug && b.slug !== this.blog?.slug);
      const byDateDesc = [...others].sort((a, b) => this.time(b.publishDate) - this.time(a.publishDate));

      const sameCat = this.blog?.category
        ? byDateDesc.filter(b => (b.category || '').toLowerCase() === this.blog.category.toLowerCase())
        : [];
      // fill up with latest posts if the category has fewer than 3
      const filler = byDateDesc.filter(b => !sameCat.includes(b));
      this.relatedBlogs = [...sameCat, ...filler].slice(0, 3);
      this.recentBlogs = byDateDesc.slice(0, 4);
    };

    if (this.allBlogs) {
      apply(this.allBlogs);
      return;
    }
    this.subs.add(
      this.companyInfoService.getBlogsList().subscribe({
        next: (res: any) => {
          this.allBlogs = res?.data?.rows ?? [];
          apply(this.allBlogs!);
        },
        error: () => { /* side lists are optional */ }
      })
    );
  }

  // ---------- media ----------

  get isVideo(): boolean {
    return this.blog?.mediaType === 'video' && !!this.blog?.video;
  }

  private setupVideo(): void {
    if (!this.isVideo) return;
    const link: string = this.blog.video;
    if (link.includes('youtube.com') || link.includes('youtu.be')) {
      const id = this.extractYoutubeId(link);
      if (id) {
        this.videoUrl = `https://www.youtube.com/embed/${id}?rel=0`;
        this.videoType = 'youtube';
      }
    } else {
      this.videoUrl = this.companyInfoService.playVideoById({ videoName: link });
      this.videoType = 'video';
    }
  }

  private extractYoutubeId(url: string): string | null {
    const patterns = [
      /(?:youtube\.com\/watch\?v=)([^&]+)/,
      /(?:youtu\.be\/)([^?&]+)/,
      /(?:youtube\.com\/embed\/)([^?&]+)/,
      /(?:youtube\.com\/shorts\/)([^?&]+)/,
    ];
    for (const p of patterns) {
      const m = url.match(p);
      if (m) return m[1];
    }
    return null;
  }

  // ---------- helpers ----------

  get tags(): string[] {
    return (this.blog?.metaKeywords || '')
      .split(',')
      .map((t: string) => t.trim())
      .filter((t: string) => !!t)
      .slice(0, 8);
  }

  private calcReadingTime(html: string): number {
    const text = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ');
    const words = text.split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
  }

  private time(d: any): number {
    const t = d ? new Date(d).getTime() : 0;
    return isNaN(t) ? 0 : t;
  }

  // ---------- share ----------

  get pageUrl(): string {
    return this.isBrowser ? window.location.href : '';
  }

  shareUrl(network: 'facebook' | 'linkedin' | 'x' | 'whatsapp'): string {
    const url = encodeURIComponent(this.pageUrl);
    const title = encodeURIComponent(this.blog?.blogTitle || '');
    switch (network) {
      case 'facebook': return `https://www.facebook.com/sharer/sharer.php?u=${url}`;
      case 'linkedin': return `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
      case 'x': return `https://twitter.com/intent/tweet?url=${url}&text=${title}`;
      case 'whatsapp': return `https://wa.me/?text=${title}%20${url}`;
    }
  }

  copyLink(): void {
    if (!this.isBrowser || !navigator.clipboard) return;
    navigator.clipboard.writeText(this.pageUrl).then(() => {
      this.linkCopied = true;
      setTimeout(() => (this.linkCopied = false), 2000);
    });
  }

  // ---------- reading progress ----------

  @HostListener('window:scroll')
  onScroll(): void {
    if (!this.isBrowser) return;
    const article = document.getElementById('blog-article');
    if (!article) return;
    const rect = article.getBoundingClientRect();
    const total = article.offsetHeight - window.innerHeight;
    const scrolled = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
    this.readProgress = total > 0 ? Math.round((scrolled / total) * 100) : 100;
  }
}
