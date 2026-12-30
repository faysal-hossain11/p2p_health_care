import { Component, OnInit, Optional } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ActivatedRoute, Router } from '@angular/router';
import { TestConfirmationOrderComponent } from '../../common/test-confirmation-order/test-confirmation-order.component';
import { TestBookingService } from '../../services/test-booking.service';
import { NavigationService } from '../../services/navigation.service';
import { PatientAuthService } from '../../services/patient-auth.service';

interface DiagnosticItem {
  itemNo: number;
  itemName: string;
  itemTypeNo: number;
  itemTypeName: string;
  buName: string;
  buNo: number;
  salesPrice: number;
}

@Component({
	selector: 'app-book-test',
	templateUrl: './book-test.component.html',
	styleUrl: './book-test.component.css'
})
export class TestBookingComponent implements OnInit {
  tests: DiagnosticItem[] = [];
  cart: DiagnosticItem[] = [];
  testTypes: any[] = [];
  departments: any[] = [];
  selectedTestType: number | null = null;
  selectedDepartment: number | null = null;
  bookingDate = '';
  bookingTime = '';
  searchValue = '';
  page = 1;
  pageSize = 9;
  totalItems = 0;
  totalPages = 0;
  loading = false;
  errorMessage = '';
  homeCollectionEnabled = false;
  homeAddress = {
    addressLine: '',
    houseNo: '',
    roadNo: '',
    blockNo: '',
    thana: '',
    district: '',
    country: 'Bangladesh',
  };
  readonly bangladeshDistricts = [
    'Bagerhat', 'Bandarban', 'Barguna', 'Barishal', 'Bhola', 'Bogura', 'Brahmanbaria',
    'Chandpur', 'Chapainawabganj', 'Chattogram', 'Chuadanga', 'Cumilla', 'Cox’s Bazar',
    'Dhaka', 'Dinajpur', 'Faridpur', 'Feni', 'Gaibandha', 'Gazipur', 'Gopalganj',
    'Habiganj', 'Jamalpur', 'Jashore', 'Jhalokati', 'Jhenaidah', 'Joypurhat', 'Khagrachhari',
    'Khulna', 'Kishoreganj', 'Kurigram', 'Kushtia', 'Lakshmipur', 'Lalmonirhat',
    'Madaripur', 'Magura', 'Manikganj', 'Meherpur', ' Moulvibazar', 'Munshiganj',
    'Mymensingh', 'Naogaon', 'Narail', 'Narayanganj', 'Narsingdi', 'Natore', 'Netrokona',
    'Nilphamari', 'Noakhali', 'Pabna', 'Panchagarh', 'Patuakhali', 'Pirojpur', 'Rajbari',
    'Rajshahi', 'Rangamati', 'Rangpur', 'Satkhira', 'Shariatpur', 'Sherpur', 'Sirajganj',
    'Sunamganj', 'Sylhet', 'Tangail', 'Thakurgaon',
  ].map((district) => district.trim());
  declarativeFormCaptchaValue: string | null = null;
  urls: any[] = [];
  bsModalRef?: BsModalRef;

  constructor(
    private testBookingService: TestBookingService,
    private navigationService: NavigationService,
    private modalService: BsModalService,
    private patientAuth: PatientAuthService,
    private router: Router,
    @Optional() private route?: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.route?.queryParamMap.subscribe((queryParams) => {
      const itemTypeNo = Number(queryParams.get('itemTypeNo'));
      this.selectedTestType = Number.isFinite(itemTypeNo) && itemTypeNo > 0 ? itemTypeNo : null;

      if (this.urls.length) {
        this.loadTests();
      }
    });
    this.loadUrls();
  }

  get canConfirmBooking(): boolean {
    return Boolean(this.cart.length && this.declarativeFormCaptchaValue);
  }

  confirmBooking(): void {
    if (!this.canConfirmBooking) {
      return;
    }

    if (!this.patientAuth.isLoggedIn) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }

    this.bsModalRef = this.modalService.show(TestConfirmationOrderComponent, {
      class: 'modal-xl order-confirmation-modal-wrapper',
      backdrop: true,
      ignoreBackdropClick: false,
      initialState: {
        cart: this.cart,
        totalPrice: this.cartTotal,
        urls: this.urls,
        bookingDate: this.bookingDate,
        bookingTime: this.bookingTime,
        onBookingSuccess: () => this.resetBooking(),
      },
    });
  }

  
  private resetBooking(): void {
    this.cart = [];
    this.declarativeFormCaptchaValue = null;
  }

  loadUrls(): void {
    const storedUrls = localStorage.getItem('urls');

    if (storedUrls) {
      try {
        const parsedUrls = JSON.parse(storedUrls);
        if (this.hasBookingUrls(parsedUrls)) {
          this.urls = Array.isArray(parsedUrls) ? parsedUrls : parsedUrls.urls;
          this.loadLookupLists();
          this.loadTests();
          return;
        }
      } catch {
        // Fetch a fresh URL configuration below.
      }
      localStorage.removeItem('urls');
    }

    this.navigationService.getUrlFromJson().subscribe({
      next: (response) => {
        if (response?.success && response.urls) {
          this.urls = response.urls;
          localStorage.setItem('urls', JSON.stringify(response.urls));
          this.loadLookupLists();
          this.loadTests();
        } else {
          this.errorMessage = 'Unable to load the diagnostic test configuration.';
        }
      },
      error: () => {
        this.errorMessage = 'Unable to load the diagnostic test configuration.';
      },
    });
  }

  loadLookupLists(): void {
    this.testBookingService.getTestTypeList(this.urls).subscribe({
      next: (response) => {
        this.testTypes = Array.isArray(response?.items) ? response.items : [];
      },
      error: () => {
        this.testTypes = [];
      },
    });

    this.testBookingService.getDepartmentList(this.urls).subscribe({
      next: (response) => {
        this.departments = Array.isArray(response?.items) ? response.items : [];
      },
      error: () => {
        this.departments = [];
      },
    });
  }

  private hasBookingUrls(urlConfig: any): boolean {
    const urls = Array.isArray(urlConfig) ? urlConfig : urlConfig?.urls;
    const hasGridUrl = urls?.some(
      (url: any) =>
        url?.title === 'Item Booking List API' ||
        url?.apiStarturl?.includes('diagnostic-item-booking/gridList'),
    );
    const hasCreateUrl = urls?.some(
      (url: any) =>
        url?.title === 'Item Booking' ||
        url?.apiStarturl?.includes('diagnostic-item-booking/create-booking'),
    );

    return Boolean(hasGridUrl && hasCreateUrl);
  }

  loadTests(): void {
    this.loading = true;
    this.errorMessage = '';
    this.testBookingService
      .getDiagnosticItemsByLength(
        this.page,
        this.pageSize,
        this.searchValue.trim(),
        this.urls,
        this.selectedTestType,
        this.selectedDepartment,
      )
      .subscribe({
        next: (response) => {
          this.tests = Array.isArray(response?.items) ? response.items : [];
          this.totalItems = Number(response?.count) || 0;
          this.totalPages = Number(response?.totalPages) || 1;
          this.loading = false;
        },
        error: () => {
          this.tests = [];
          this.loading = false;
          this.errorMessage = 'Unable to load diagnostic tests right now.';
        },
      });
  }

  searchTests(): void {
    this.page = 1;
    this.loadTests();
  }

  get filteredTests(): DiagnosticItem[] {
    return this.tests.filter((test) =>
      (!this.selectedTestType || String(test.itemTypeNo) === String(this.selectedTestType)) &&
      (!this.selectedDepartment || String(test.buNo) === String(this.selectedDepartment)),
    );
  }

  onFilterChange(): void {
    this.page = 1;
    this.loadTests();
  }

  isFilterSelected(option: string | number | null, selected: string | number | null): boolean {
    return option !== null && option !== undefined && selected !== null && selected !== undefined &&
      String(option) === String(selected);
  }

  addToCart(test: DiagnosticItem): void {
    if (!this.cart.some((item) => item.itemNo === test.itemNo)) {
      this.cart = [...this.cart, test];
    }
  }

  removeFromCart(test: DiagnosticItem): void {
    this.cart = this.cart.filter((item) => item.itemNo !== test.itemNo);
  }

  isInCart(test: DiagnosticItem): boolean {
    return this.cart.some((item) => item.itemNo === test.itemNo);
  }

  get cartTotal(): number {
    return this.cart.reduce((total, item) => total + (Number(item.salesPrice) || 0), 0);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.page) {
      return;
    }
    this.page = page;
    this.loadTests();
  }

  get pageNumbers(): number[] {
    const start = Math.max(1, this.page - 2);
    const end = Math.min(this.totalPages, start + 4);
    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  }

  get firstItemNumber(): number {
    return this.totalItems ? (this.page - 1) * this.pageSize + 1 : 0;
  }

  get lastItemNumber(): number {
    return Math.min(this.page * this.pageSize, this.totalItems);
  }
}
