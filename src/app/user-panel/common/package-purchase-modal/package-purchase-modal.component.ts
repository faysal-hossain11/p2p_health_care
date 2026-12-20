import {
  Component, ElementRef, EventEmitter, HostListener, Input, OnDestroy, OnInit, Output, ViewChild,
} from '@angular/core';
import { Subscription, timer } from 'rxjs';
import { HealthPackageService, LocationOption } from '../../services/health-package.service';

type PurchaseStep = 'details' | 'payment' | 'done';
type PayMethod = 'bkash' | 'nagad' | 'card';

@Component({
  selector: 'app-package-purchase-modal',
  templateUrl: './package-purchase-modal.component.html',
  styleUrl: './package-purchase-modal.component.css',
})
export class PackagePurchaseModalComponent implements OnInit, OnDestroy {
  @Input() packageName = '';
  @Input() packagePrice = 0;
  @Output() closed = new EventEmitter<void>();

  @ViewChild('dialog', { static: true }) dialogRef!: ElementRef<HTMLElement>;

  step: PurchaseStep = 'details';
  paying = false;
  reference = '';

  readonly mobilePattern = '^(\\+?88)?01[3-9]\\d{8}$';
  readonly countries = ['Bangladesh'];
  readonly payMethods: Array<{ key: PayMethod; label: string; icon: string }> = [
    { key: 'bkash', label: 'bKash', icon: 'bi-phone' },
    { key: 'nagad', label: 'Nagad', icon: 'bi-phone' },
    { key: 'card', label: 'Card', icon: 'bi-credit-card' },
  ];

  form = {
    name: '',
    mobile: '',
    addressLine: '',
    houseNo: '',
    roadNo: '',
    blockNo: '',
    districtNo: null as number | null,
    thanaNo: null as number | null,
    country: 'Bangladesh',
    breakfast: 'Vegetarian' as 'Vegetarian' | 'Non-vegetarian',
    payMethod: 'bkash' as PayMethod,
  };

  districts: LocationOption[] = [];
  thanas: LocationOption[] = [];
  loadingDistricts = false;
  loadingThanas = false;
  locationError = '';

  private subs = new Subscription();
  private thanaSub?: Subscription;
  private previousFocus: HTMLElement | null = null;

  constructor(private packageService: HealthPackageService) {}

  ngOnInit(): void {
    this.previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    setTimeout(() => this.dialogRef.nativeElement.querySelector<HTMLElement>('input')?.focus());
    this.loadDistricts();
  }

  ngOnDestroy(): void {
    document.body.style.overflow = '';
    this.subs.unsubscribe();
    this.thanaSub?.unsubscribe();
    this.previousFocus?.focus?.();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (!this.paying) this.close();
  }

  close(): void {
    this.closed.emit();
  }

  loadDistricts(): void {
    this.loadingDistricts = true;
    this.locationError = '';
    this.subs.add(
      this.packageService.getDistricts().subscribe({
        next: (list) => {
          this.districts = list;
          this.loadingDistricts = false;
        },
        error: () => {
          this.loadingDistricts = false;
          this.locationError = 'Could not load districts. Please try again.';
        },
      })
    );
  }

  onDistrictChange(districtNo: number | null): void {
    this.form.districtNo = districtNo;
    this.form.thanaNo = null;
    this.thanas = [];
    this.thanaSub?.unsubscribe();
    if (districtNo == null) return;

    this.loadingThanas = true;
    this.locationError = '';
    this.thanaSub = this.packageService.getThanas(districtNo).subscribe({
      next: (list) => {
        this.thanas = list;
        this.loadingThanas = false;
      },
      error: () => {
        this.loadingThanas = false;
        this.locationError = 'Could not load thanas for this district. Please try again.';
      },
    });
  }

  get selectedDistrict(): string {
    return this.districts.find((d) => d.id === this.form.districtNo)?.name ?? '';
  }

  get selectedThana(): string {
    return this.thanas.find((t) => t.id === this.form.thanaNo)?.name ?? '';
  }

  goToPayment(valid: boolean | null): void {
    if (!valid || this.form.districtNo == null || this.form.thanaNo == null) return;
    this.step = 'payment';
  }

  pay(): void {
    if (this.paying) return;
    this.paying = true;
    // Demo only: no payment gateway or booking API is called yet.
    this.subs.add(
      timer(1200).subscribe(() => {
        this.reference = `PKG-${Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, '0')}`;
        this.paying = false;
        this.step = 'done';
      })
    );
  }
}
