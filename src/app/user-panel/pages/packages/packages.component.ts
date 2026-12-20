import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { CompanyInfoService } from '../../services/companyInfo.service';
import {
  HealthPackageItem, HealthPackageService, PACKAGE_CATEGORIES, PackageAudience, PackageCategory,
} from '../../services/health-package.service';

interface PackageSection {
  category: PackageCategory;
  packages: HealthPackageItem[];
}

type AudienceFilter = 'all' | PackageAudience;

const SLIDE_INTERVAL_MS = 5000;
const MAX_VISIBLE_DOTS = 21;

@Component({
  selector: 'app-packages',
  templateUrl: './packages.component.html',
  styleUrl: './packages.component.css',
})
export class PackagesComponent implements OnInit, OnDestroy {
  companyData: any = {};

  loading = true;
  loadError = false;

  allPackages: HealthPackageItem[] = [];
  filteredPackages: HealthPackageItem[] = [];
  sections: PackageSection[] = [];
  openSections = new Set<string>();

  readonly filters: Array<{ key: AudienceFilter; label: string }> = [
    { key: 'all', label: 'All' },
    { key: 'men', label: 'Men' },
    { key: 'women', label: 'Women' },
    { key: 'couples', label: 'Couples' },
    { key: 'child', label: 'Child' },
    { key: 'everyone', label: 'Everyone' },
  ];
  activeFilter: AudienceFilter = 'all';
  filterCounts: Record<string, number> = {};

  // Hero slider
  currentSlide = 0;
  private slideTimer?: ReturnType<typeof setInterval>;
  private sliderPaused = false;
  private touchStartX: number | null = null;
  private readonly reducedMotion =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  private sub?: Subscription;

  constructor(private companyInfo: CompanyInfoService, private packageService: HealthPackageService) {}

  ngOnInit(): void {
    this.getCompanyInfoFromLocalStorage();
    this.loadPackages();
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    this.stopSlider();
  }

  loadPackages(): void {
    this.loading = true;
    this.loadError = false;
    this.sub?.unsubscribe();
    this.sub = this.packageService.getPackages().subscribe({
      next: (list) => {
        this.allPackages = list;
        this.filterCounts = this.filters.reduce((acc, f) => {
          acc[f.key] = f.key === 'all' ? list.length : list.filter((p) => p.audience === f.key).length;
          return acc;
        }, {} as Record<string, number>);
        this.applyFilter(this.activeFilter);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.loadError = true;
      },
    });
  }

  applyFilter(filter: AudienceFilter): void {
    this.activeFilter = filter;
    this.filteredPackages = filter === 'all'
      ? this.allPackages
      : this.allPackages.filter((p) => p.audience === filter);

    this.sections = PACKAGE_CATEGORIES
      .map((category) => ({
        category,
        packages: this.filteredPackages.filter((p) => p.category.key === category.key),
      }))
      .filter((s) => s.packages.length > 0);

    this.openSections = new Set(this.sections.length ? [this.sections[0].category.key] : []);
    this.goToSlide(0);
    this.startSlider();
  }

  // ---- sections ----

  isOpen(key: string): boolean {
    return this.openSections.has(key);
  }

  toggleSection(key: string): void {
    this.openSections.has(key) ? this.openSections.delete(key) : this.openSections.add(key);
  }

  jumpToSection(key: string): void {
    this.openSections.add(key);
    setTimeout(() => {
      document.getElementById(`section-${key}`)?.scrollIntoView({
        behavior: this.reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  }

  sectionNumbers(section: PackageSection): string {
    const numbers = section.packages.map((p) => p.packageNumber);
    return numbers.length > 6 ? `${numbers.slice(0, 6).join(' · ')} …` : numbers.join(' · ');
  }

  // ---- hero slider ----

  get slides(): HealthPackageItem[] {
    return this.filteredPackages;
  }

  get activeSlide(): HealthPackageItem | null {
    return this.slides[this.currentSlide] ?? null;
  }

  /** A window of dots around the current slide so long lists stay compact. */
  get visibleDots(): number[] {
    const total = this.slides.length;
    const count = Math.min(total, MAX_VISIBLE_DOTS);
    const start = Math.min(Math.max(0, this.currentSlide - Math.floor(count / 2)), total - count);
    return Array.from({ length: count }, (_, i) => start + i);
  }

  goToSlide(index: number): void {
    const total = this.slides.length;
    this.currentSlide = total ? (index + total) % total : 0;
  }

  nextSlide(): void {
    this.goToSlide(this.currentSlide + 1);
    this.startSlider();
  }

  prevSlide(): void {
    this.goToSlide(this.currentSlide - 1);
    this.startSlider();
  }

  selectSlide(index: number): void {
    this.goToSlide(index);
    this.startSlider();
  }

  pauseSlider(paused: boolean): void {
    this.sliderPaused = paused;
  }

  onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.touches[0]?.clientX ?? null;
  }

  onTouchEnd(event: TouchEvent): void {
    if (this.touchStartX === null) return;
    const delta = (event.changedTouches[0]?.clientX ?? this.touchStartX) - this.touchStartX;
    this.touchStartX = null;
    if (Math.abs(delta) > 40) {
      delta < 0 ? this.nextSlide() : this.prevSlide();
    }
  }

  private startSlider(): void {
    this.stopSlider();
    if (this.reducedMotion || this.slides.length < 2) return;
    this.slideTimer = setInterval(() => {
      if (!this.sliderPaused && !document.hidden) this.goToSlide(this.currentSlide + 1);
    }, SLIDE_INTERVAL_MS);
  }

  private stopSlider(): void {
    if (this.slideTimer) clearInterval(this.slideTimer);
    this.slideTimer = undefined;
  }

  trackByPackage(_: number, p: HealthPackageItem): number {
    return p.packageNo;
  }

  // ---- company info (hotline) ----

  getCompanyInfoList(): void {
    this.companyInfo.getCompanyInfoList({}).subscribe((res) => {
      this.companyData = res?.data?.rows?.[0] ?? {};
      if (Object.keys(this.companyData).length > 0) {
        localStorage.setItem('companyInfo', JSON.stringify(this.companyData));
      }
    });
  }

  getCompanyInfoFromLocalStorage(): void {
    const saved = localStorage.getItem('companyInfo');
    if (saved) {
      try {
        this.companyData = JSON.parse(saved) ?? {};
        return;
      } catch {
        localStorage.removeItem('companyInfo');
      }
    }
    this.getCompanyInfoList();
  }
}
