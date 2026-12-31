import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { HealthPackageItem, HealthPackageService } from '../../services/health-package.service';
import { PatientAuthService } from '../../services/patient-auth.service';

const DEFAULT_HOTLINE = '09643 80 80 80';

@Component({
  selector: 'app-package-details',
  templateUrl: './package-details.component.html',
  styleUrl: './package-details.component.css'
})
export class PackageDetailsComponent implements OnInit, OnDestroy {

  healthPackage: HealthPackageItem | null = null;
  loading = true;
  loadError = false;
  showPurchase = false;
  /** True when the booking form was opened from "Gift it" / "Gift of Wellness". */
  giftMode = false;

  readonly offerText = 'Free breakfast — veg or non-veg, choose at checkout.';
  readonly location = 'Chattogram, Bangladesh';
  readonly breadcrumbParents = [{ label: 'Packages', link: '/packages' }];
  contactNumber = DEFAULT_HOTLINE;

  private sub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private toastr: ToastrService,
    private packageService: HealthPackageService,
    private patientAuth: PatientAuthService,
  ) { }

  ngOnInit(): void {
    this.contactNumber = this.readHotline();
    this.load();
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  load(): void {
    this.sub?.unsubscribe();
    this.sub = this.route.paramMap.pipe(
      map((params) => parseInt(params.get('packageNo') ?? '', 10)),
      switchMap((packageNo) => {
        this.loading = true;
        this.loadError = false;
        this.showPurchase = false;
        return this.packageService.getPackageByNo(packageNo);
      }),
    ).subscribe({
      next: (pkg) => {
        this.loading = false;
        this.healthPackage = pkg;
        if (!pkg) {
          this.toastr.info('That package is no longer available.');
          this.router.navigate(['/packages']);
        }
      },
      error: () => {
        this.loading = false;
        this.loadError = true;
      },
    });
  }

  get contactLink(): string {
    return `tel:${this.contactNumber.replace(/[^\d+]/g, '')}`;
  }

  /** Some packages have no price in the package setup; they can still be booked and staff confirm the price. */
  get hasPrice(): boolean {
    return !!this.healthPackage && this.healthPackage.packagePrice > 0;
  }

  /** Regular price minus selling price, in whole taka; 0 when there is no real discount. */
  get savings(): number {
    if (!this.healthPackage || !this.hasPrice) return 0;
    const { regularPrice, packagePrice } = this.healthPackage;
    return Math.max(0, Math.round(regularPrice) - Math.round(packagePrice));
  }

  get breadcrumbLabel(): string {
    const name = this.healthPackage?.packageName ?? '';
    return name.length > 28 ? `${name.slice(0, 28)}…` : name;
  }

  openPurchase(gift = false): void {
    if (!this.healthPackage) return;
    // Bookings (and gifts) are saved to the patient's account, so sign-in comes first.
    if (!this.patientAuth.isLoggedIn) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url, reason: gift ? 'gift' : 'book' } });
      return;
    }
    this.giftMode = gift;
    this.showPurchase = true;
  }

  async sharePackage(): Promise<void> {
    if (!this.healthPackage) {
      return;
    }

    const price = this.healthPackage.packagePrice > 0 ? ` - ৳${this.healthPackage.packagePrice}` : '';
    const shareData = {
      title: this.healthPackage.packageName,
      text: `${this.healthPackage.packageName}${price}`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareData.url);
        this.toastr.success('Package link copied to clipboard.');
        return;
      }

      this.toastr.error('Sharing is not supported in this browser.');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      this.toastr.error('Could not share this package. Please try again.');
    }
  }

  private readHotline(): string {
    try {
      const hotline = JSON.parse(localStorage.getItem('companyInfo') ?? '{}')?.hotline;
      return typeof hotline === 'string' && hotline.trim() ? hotline.trim() : DEFAULT_HOTLINE;
    } catch {
      return DEFAULT_HOTLINE;
    }
  }
}
