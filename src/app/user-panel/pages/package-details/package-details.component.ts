import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { HealthPackage, HEALTH_PACKAGES } from '../packages/health-packages.data';

@Component({
  selector: 'app-package-details',
  templateUrl: './package-details.component.html',
  styleUrl: './package-details.component.css'
})
export class PackageDetailsComponent implements OnInit {

  packages_details: HealthPackage[] = HEALTH_PACKAGES;
  companyData: any;
  lowestPackagePrice = 7500;
  healthPackage: HealthPackage | null = null;
  savingsAmount = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private toastr: ToastrService,
  ) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const order = Number(params.get('order'));
      this.healthPackage = HEALTH_PACKAGES.find((item) => item.order === order) ?? null;
      this.savingsAmount = this.healthPackage?.regularPrice
        ? Math.max(0, this.healthPackage.regularPrice - Number(this.healthPackage.packagePrice))
        : 0;

      if (!this.healthPackage) {
        this.router.navigate(['/packages']);
      }
    });
  }

  async sharePackage(): Promise<void> {
    if (!this.healthPackage) {
      return;
    }

    const shareData = {
      title: this.healthPackage.packageName,
      text: `${this.healthPackage.packageName} - ৳${this.healthPackage.packagePrice}`,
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
}
