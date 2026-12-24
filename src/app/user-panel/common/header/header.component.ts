import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Component, ElementRef, HostListener, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { LanguageService } from '../../../service/language.service';
import { CompanyInfoService } from '../../services/companyInfo.service';
import { PatientAuthService } from '../../services/patient-auth.service';

interface MenuLink {
  key: string;                                   // i18n key
  link: string;
  icon: string;                                  // bootstrap-icons class
  queryParams?: Record<string, string | number>;
  primary?: boolean;                             // highlighted button in the mobile drawer
  action?: 'logout';                             // runs instead of navigating
}

interface MenuGroup {
  id: string;
  key: string;
  icon: string;                                  // used in the mobile drawer
  link?: string;                                 // plain link when there is no dropdown
  heading?: string;                              // i18n key for the small uppercase panel title
  cols?: 1 | 2;
  align?: 'start' | 'end';
  items?: MenuLink[];
}

interface ActionGroup {
  id: string;
  key: string;
  icon: string;
  btnClass: string;
  items: MenuLink[];
}

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit, OnDestroy {
  readonly menu: MenuGroup[] = [
    { id: 'home', key: 'header.nav.home', icon: 'bi-house', link: '/home' },
    {
      id: 'services',
      key: 'header.nav.services.label',
      icon: 'bi-grid-3x3-gap',
      heading: 'header.nav.services.heading',
      cols: 2,
      items: [
        { key: 'header.nav.services.diagnostic',     link: '/services',           icon: 'bi-flask' },
        { key: 'header.nav.services.healthPackages', link: '/packages', queryParams: { itemTypeNo: 6 }, icon: 'bi-heart-pulse' },
        { key: 'header.nav.services.homeService',    link: '/book',       icon: 'bi-house' },            // TODO
        { key: 'header.nav.services.corporate',      link: '/corporate', icon: 'bi-buildings' },     // TODO
        { key: 'header.nav.services.symptomChecker', link: '/symptom-checker',    icon: 'bi-activity' },
        { key: 'header.nav.services.nightLab',       link: '/night-lab',          icon: 'bi-moon' },            // TODO
        { key: 'header.nav.services.bookTest',       link: '/book',               icon: 'bi-clipboard-check' },
        { key: 'header.nav.services.downloadReport', link: '/report',             icon: 'bi-file-earmark-arrow-down' },
        { key: 'header.nav.services.community',      link: '/community',          icon: 'bi-people' },          // TODO
        { key: 'header.nav.services.career',         link: '/career',             icon: 'bi-briefcase' },
      ],
    },
    {
      id: 'about',
      key: 'header.nav.about.label',
      icon: 'bi-info-circle',
      heading: 'header.nav.about.heading',
      items: [
        { key: 'header.nav.about.aboutUs',      link: '/about',   icon: 'bi-info-circle' },
        { key: 'header.nav.about.mediaArchive', link: '/gallery', icon: 'bi-image' },
      ],
    },
    { id: 'insight', key: 'header.nav.healthInsight', icon: 'bi-newspaper', link: '/blogs' },
    {
      id: 'contact',
      key: 'header.nav.contact.label',
      icon: 'bi-telephone',
      align: 'end',
      items: [
        { key: 'header.nav.contact.contact',  link: '/contact',  icon: 'bi-people' },
        { key: 'header.nav.contact.feedback', link: '/feedback', icon: 'bi-chat-heart' },                       // TODO
      ],
    },
  ];

  private readonly guestAccount: ActionGroup = {
    id: 'account',
    key: 'header.actions.account.label',
    icon: 'bi-box-arrow-in-right',
    btnClass: 'brand-btn-outline-light',
    items: [
      { key: 'header.actions.account.register', link: '/register', icon: 'bi-person-plus' },
      { key: 'header.actions.account.signIn',   link: '/login',    icon: 'bi-box-arrow-in-right' },
    ],
  };

  private readonly patientAccount: ActionGroup = {
    id: 'account',
    key: 'header.actions.account.myAccount',
    icon: 'bi-person-circle',
    btnClass: 'brand-btn-outline-light',
    items: [
      { key: 'header.actions.account.dashboard',  link: '/patient/dashboard', icon: 'bi-grid' },
      { key: 'header.actions.account.myBookings', link: '/patient/bookings',  icon: 'bi-bag-check' },
      { key: 'header.actions.account.profile',    link: '/patient/profile',   icon: 'bi-person' },
      { key: 'header.actions.account.signOut',    link: '/login',             icon: 'bi-box-arrow-right', action: 'logout' },
    ],
  };

  actions: ActionGroup[] = [
    {
      id: 'book',
      key: 'header.actions.bookReport.label',
      icon: 'bi-flask',
      btnClass: 'brand-btn-primary',
      items: [
        { key: 'header.actions.bookReport.bookTest',       link: '/book',   icon: 'bi-clipboard-check', primary: true },
        { key: 'header.actions.bookReport.downloadReport', link: '/report', icon: 'bi-file-earmark-arrow-down' },
      ],
    },
    this.guestAccount,
  ];
  
  activeMenu: string | null = null;
  isHomePage = false;
  hasSubpageBanner = false;
  isScrolled = false;
  isHidden = false;
  private lastScrollTop = 0;
  private readonly subpageBannerRoutes = [
    '/about',
    '/blogs',
    '/services',
    '/departments',
    '/packages',
    '/gallery',
    '/contact-us',
    '/contact',
    '/corporate',
    '/career',
    '/book',
    '/symptom-checker',
    '/feedback',
    '/testimonial',
    '/community',
    '/report',
    '/night-lab'
  ];
  private readonly subpageBannerRoutePrefixes = [
    '/services/',
    '/departments/',
    '/doctors/',
    '/career/',
    '/packages/'
  ];
  private routerSub!: Subscription;
  private patientSub?: Subscription;
  isDarkMode = false;

  isMobileMenuOpen = false;
  activeMobileSubmenu: string = 'none';

  companyData:any;

  constructor(
    private eRef: ElementRef,
    private router: Router,
    private language: LanguageService,
    @Inject(DOCUMENT) private document: Document,
    @Inject(PLATFORM_ID) private platformId: Object,
    private companyInfo: CompanyInfoService,
    private patientAuth: PatientAuthService,
  ) {
    this.isDarkMode = this.document.body.classList.contains('dark-mode');
  }

  ngOnInit() {
    this.checkRoute(this.router.url);

    this.routerSub = this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.checkRoute(event.urlAfterRedirects);
      });

    this.getCompanyInfoFromLocalStorage();

    // Swap "Register / Sign In" for "My Account" while a patient is signed in.
    this.patientSub = this.patientAuth.patient$.subscribe((patient) => {
      this.actions = [this.actions[0], patient ? this.patientAccount : this.guestAccount];
    });
  }

  onMenuLinkClick(link: MenuLink, event: Event): void {
    if (link.action === 'logout') {
      event.preventDefault();
      this.patientAuth.logout();
    }
  }

  getCompanyInfoList(){
    this.companyInfo.getCompanyInfoList({}).subscribe(
      (res) => {
        this.companyData = res.data.rows[0] ? res.data.rows[0] : {};
        
        if (this.companyData && Object.keys(this.companyData).length > 0) {
          localStorage.setItem('companyInfo', JSON.stringify(this.companyData));
        }
      }
    )
  }

  getCompanyInfoFromLocalStorage(){
    const savedCompanyInfo = localStorage.getItem('companyInfo');
    if (savedCompanyInfo) {
      this.companyData = JSON.parse(savedCompanyInfo);
    }
    else{
      this.getCompanyInfoList();
    }
  }

  ngOnDestroy() {
    if (this.routerSub) this.routerSub.unsubscribe();
    this.patientSub?.unsubscribe();
  }

  toggleDarkMode() {
    this.isDarkMode = !this.isDarkMode;

    if (this.isDarkMode) {
      this.document.body.classList.add('dark-mode');
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('theme', 'dark');
      }
    } else {
      this.document.body.classList.remove('dark-mode');
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('theme', 'light');
      }
    }
  }

  toggleLanguage() {
    this.language.toggle();
  }

  private checkRoute(url: string) {
    const path = url.split('?')[0];
    this.isHomePage = path === '/' || path === '/home';
    this.hasSubpageBanner =
      this.subpageBannerRoutes.includes(path) ||
      this.subpageBannerRoutePrefixes.some((route) => path.startsWith(route));
    this.updateGlobalScrollState();
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    const scrollTop =
      window.pageYOffset ||
      this.document.documentElement.scrollTop ||
      this.document.body.scrollTop ||
      0;

    this.isHidden = scrollTop > 120 && scrollTop > this.lastScrollTop;
    this.lastScrollTop = scrollTop;
    this.isScrolled = scrollTop > 10;
    this.updateGlobalScrollState();
  }

  private updateGlobalScrollState() {
    const body = this.document.body;
    if (this.isHomePage && !this.isScrolled) body.classList.add('on-top-home');
    else body.classList.remove('on-top-home');
  }

  toggleMenu(menu: string, event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.activeMenu = this.activeMenu === menu ? null : menu;
  }

  @HostListener('document:click', ['$event'])
  clickOutside(event: Event) {
    if (!this.eRef.nativeElement.contains(event.target)) this.activeMenu = null;
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }
}
