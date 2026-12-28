import { CommonModule } from "@angular/common";
import { NgModule, NO_ERRORS_SCHEMA } from "@angular/core";
import { ToastrModule, ToastrService } from "ngx-toastr";
import { HomeLayoutComponent } from "./home-layout/home-layout.component";
import { HomeComponent } from "./pages/home/home.component";
import { CompanyInfoService } from "./services/companyInfo.service";
import { NavigationService } from "./services/navigation.service";
import { SeoService } from "./services/seo.service";
import { SpecialistListService } from "./services/specialist-list.service";
import { UserPanelRoutingModule } from "./user-panel-routing.module";
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient, withInterceptorsFromDi } from "@angular/common/http";
import { SlickCarouselModule } from 'ngx-slick-carousel';
import { NgSelectModule } from '@ng-select/ng-select';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { JobResolver } from "./resolvers/job.resolver";
import { BlogResolver } from "./resolvers/blog.resolver";
import { TestsResolver } from "./resolvers/tests.resolver";
import { DepartmentResolver } from "./resolvers/department.resolver";
import { NgPipesModule } from 'ngx-pipes';
import { TranslateModule } from '@ngx-translate/core';

import { SubpagesHeaderComponent } from './common/subpages-header/subpages-header.component';
import { AboutUsLinkCtaComponent } from './common/about-us-link-cta/about-us-link-cta.component';
import { DoctorCardMiniComponent } from './common/doctor-card-mini/doctor-card-mini.component';
import { DoctorCardDetailedComponent } from './common/doctor-card-detailed/doctor-card-detailed.component';
import { DepartmentCardComponent } from './common/department-card/department-card.component';
import { ServicesCardComponent } from './common/services-card/services-card.component';
import { ServiceLinkCtaCardComponent } from './common/service-link-cta-card/service-link-cta-card.component';
import { TestimonialCardComponent } from './common/testimonial-card/testimonial-card.component';
import { FaqCardComponent } from './common/faq-card/faq-card.component';
import { PackageCardComponent } from './common/package-card/package-card.component';
import { PackageSectionComponent } from './common/package-section/package-section.component';
import { QuickLinkCardComponent } from './common/quick-link-card/quick-link-card.component';
import { QuickLinkSectionComponent } from './common/quick-link-section/quick-link-section.component';
import { GetAppointmentCtaCardComponent } from './common/get-appointment-cta-card/get-appointment-cta-card.component';
import { HotlineCtaComponent } from './common/hotline-cta/hotline-cta.component';
import { VisitUsCardComponent } from './common/visit-us-card/visit-us-card.component';
import { SearchBarComponent } from './common/search-bar/search-bar.component';
import { PageIntroModuleComponent } from './common/page-intro-module/page-intro-module.component';
import { GalleryItemCardComponent } from './common/gallery-item-card/gallery-item-card.component';
import { SendMessageFormCardComponent } from './common/send-message-form-card/send-message-form-card.component';
import { TopHeaderComponent } from './common/top-header/top-header.component';
import { NavigationComponent } from './common/navigation/navigation.component';
import { FooterComponent } from './common/footer/footer.component';
import { CopyrightComponent } from './common/copyright/copyright.component';
import { JobCircularCardComponent } from './common/job-circular-card/job-circular-card.component';
import { AboutUsCtaComponent } from './common/about-us-cta/about-us-cta.component';
import { AboutUsComponent } from './pages/about-us/about-us.component';
import { CompanyComponent } from './pages/about-us/company/company.component';
import { WhyChooseUsComponent } from './pages/about-us/why-choose-us/why-choose-us.component';
import { ValuesComponent } from './pages/about-us/values/values.component';
import { MissionComponent } from './pages/about-us/mission/mission.component';
import { VisionComponent } from './pages/about-us/vision/vision.component';
import { ServicesComponent } from './pages/services/services.component';
import { ServiceDetailsComponent } from './pages/services/service-details/service-details.component';
import { DepartmentsComponent } from './pages/departments/departments.component';
import { DepartmentDetailsComponent } from './pages/departments/department-details/department-details.component';
import { DoctorsComponent } from './pages/doctors/doctors.component';
import { DoctorDetailsComponent } from './pages/doctors/doctor-details/doctor-details.component';
import { PackagesComponent } from './pages/packages/packages.component';
import { GalleryComponent } from './pages/gallery/gallery.component';
import { ContactUsComponent } from './pages/contact-us/contact-us.component';
import { RecaptchaModule, RecaptchaFormsModule, RECAPTCHA_SETTINGS, RecaptchaSettings } from 'ng-recaptcha';
import { AppointmentComponent } from './pages/appointment/appointment.component';
import { PrivacyPolicyComponent } from './pages/privacy-policy/privacy-policy.component';
import { TermsConditionsComponent } from './pages/terms-conditions/terms-conditions.component';
import { CareerComponent } from './pages/career/career.component';
import { CareerDetailsComponent } from './pages/career/career-details/career-details.component';
import { FaqComponent } from './pages/faq/faq.component';
import { HeroBannerComponent } from './common/hero-banner/hero-banner.component';
import { DepartmentSectionComponent } from './pages/home/department-section/department-section.component';
import { FaqSectionComponent } from './pages/home/faq-section/faq-section.component';
import { HotlineVisitUsSectionComponent } from './common/hotline-visit-us-section/hotline-visit-us-section.component';
import { CorporateSectionComponent } from './pages/home/corporate-section/corporate-section.component';
import { HeaderComponent } from './common/header/header.component';
import { BlogCardComponent } from './common/blog-card/blog-card.component';
import { TestimonialSectionComponent } from './pages/home/testimonial-section/testimonial-section.component';
import { BlogSectionComponent } from './common/blog-section/blog-section.component';
import { BlogsComponent } from './pages/blogs/blogs.component';
import { BlogItemComponent } from "./common/blog-item/blog-item.component";
import { DoctorSectionComponent } from './pages/home/doctor-section/doctor-section.component';
import { ServiceSectionComponent } from './pages/home/service-section/service-section.component';
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { OurTechnologyEquipmentComponent } from './pages/about-us/our-technology-equipment/our-technology-equipment.component';
import { GallerySectionComponent } from './pages/about-us/gallery-section/gallery-section.component';
import { CertificationsAndAccreditationComponent } from './pages/about-us/certifications-and-accreditation/certifications-and-accreditation.component';
import { JobItemComponent } from "./common/job-item/job-item.component";
import { ReportDownloadComponent } from './pages/report-download/report-download.component';
import { SymptompsCheckerComponent } from './pages/symptomps-checker/symptomps-checker.component';
import { LoginComponent } from "./pages/login/login.component";
import { TabsModule } from "ngx-bootstrap/tabs";
import { BlogVideoCardComponent } from './common/blog-video-card/blog-video-card.component';
import { SharedModule } from "../shared/shared.module";
import { OurGoalsComponent } from './pages/about-us/our-goals/our-goals.component';
import { OurObjectivesComponent } from './pages/about-us/our-objectives/our-objectives.component';
import { BrandPopupComponent } from "./home-layout/brand-popup/brand-popup.component";
import { WhyChooseUsSectionComponent } from './pages/home/why-choose-us-section/why-choose-us-section.component';
import { BookingDoctorModalComponent } from './pages/doctors/booking-doctor-modal/booking-doctor-modal.component';
import { DoctorCheckoutComponent } from './pages/doctors/doctor-checkout/doctor-checkout.component';
import { AppointmentConfirmationComponent } from './pages/doctors/appointment-confirmation/appointment-confirmation.component';
import { TestConfirmationOrderComponent } from "./common/test-confirmation-order/test-confirmation-order.component";
import { TestBookingReceiptComponent } from "./common/test-booking-receipt/test-booking-receipt.component";
import { RegisterPatientListComponent } from "./common/register-patient-list/register-patient-list.component";
import { TestBookingCardComponent } from "./common/test-booking-card/test-booking-card.component";

import { environment } from "../../environments/environment";
import { TestBookingComponent } from "./pages/book-test/book-test.component";
import { ReportPageComponent } from "./pages/report-page/report-page.component";
import { HealthPackageCardMiniComponent } from './common/health-package-card-mini/health-package-card-mini.component';
import { DiagnosticCardComponent } from './common/diagnostic-card/diagnostic-card.component';
import { CorporateCardComponent } from './common/corporate-card/corporate-card.component';
import { CorporateComponent } from './pages/corporate/corporate.component';
import { ManagementTeamCardComponent } from './common/management-team-card/management-team-card.component';
import { AboutUsCardComponent } from './common/about-us-card/about-us-card.component';
import { SectionLayoutComponent } from './common/section-layout/section-layout.component';
import { FeedbackComponent } from './pages/feedback/feedback.component';
import { TestimonialsComponent } from './pages/testimonials/testimonials.component';
import { TestimonialHorizontalCardComponent } from './common/testimonial-horizontal-card/testimonial-horizontal-card.component';
import { TestimonialFormComponent } from './pages/testimonials/testimonial-form/testimonial-form.component';
import { BreadcrumbComponent } from './common/breadcrumb/breadcrumb.component';
import { HealthCommunityComponent } from './pages/health-community/health-community.component';
import { CommunityJoinFormComponent } from './pages/health-community/community-join-form/community-join-form.component';
import { NightLabComponent } from './pages/night-lab/night-lab.component';
import { InvestigationCardComponent } from './pages/night-lab/investigation-card/investigation-card.component';
import { CorporateEnrollmentFormComponent } from './pages/corporate/corporate-enrollment-form/corporate-enrollment-form.component';
import { PackageDetailsComponent } from './pages/package-details/package-details.component';
import { PackagePurchaseModalComponent } from './common/package-purchase-modal/package-purchase-modal.component';
import { RegisterComponent } from './pages/register/register.component';
import { PatientLoginComponent } from './pages/patient-login/patient-login.component';
import { PatientDashboardComponent } from './pages/patient-dashboard/patient-dashboard.component';
import { BlogDetailsComponent } from './pages/blog-details/blog-details.component';



@NgModule({
  declarations: [
    HomeLayoutComponent,
    HomeComponent,
    SubpagesHeaderComponent,
    AboutUsLinkCtaComponent,
    DoctorCardMiniComponent,
    DoctorCardDetailedComponent,
    DepartmentCardComponent,
    ServicesCardComponent,
    ServiceLinkCtaCardComponent,
    TestimonialCardComponent,
    FaqCardComponent,
    PackageCardComponent,
    PackageSectionComponent,
    QuickLinkCardComponent,
    QuickLinkSectionComponent,
    GetAppointmentCtaCardComponent,
    HotlineCtaComponent,
    VisitUsCardComponent,
    SearchBarComponent,
    PageIntroModuleComponent,
    GalleryItemCardComponent,
    SendMessageFormCardComponent,
    TopHeaderComponent,
    NavigationComponent,
    FooterComponent,
    CopyrightComponent,
    JobCircularCardComponent,
    AboutUsCtaComponent,
    AboutUsComponent,
    CompanyComponent,
    WhyChooseUsComponent,
    ValuesComponent,
    MissionComponent,
    VisionComponent,
    ServicesComponent,
    ServiceDetailsComponent,
    DepartmentsComponent,
    DepartmentDetailsComponent,
    DoctorsComponent,
    DoctorDetailsComponent,
    PackagesComponent,
    GalleryComponent,
    ContactUsComponent,
    AppointmentComponent,
    PrivacyPolicyComponent,
    TermsConditionsComponent,
    CareerComponent,
    CareerDetailsComponent,
    FaqComponent,
    HeroBannerComponent,
    DepartmentSectionComponent,
    FaqSectionComponent,
    HotlineVisitUsSectionComponent,
    CorporateSectionComponent,
    HeaderComponent,
    BlogCardComponent,
    TestimonialSectionComponent,
    BlogSectionComponent,
    BlogsComponent,
    BlogItemComponent,
    DoctorSectionComponent,
    ServiceSectionComponent,
    TestBookingComponent,
    OurTechnologyEquipmentComponent,
    GallerySectionComponent,
    CertificationsAndAccreditationComponent,
    JobItemComponent,
    ReportDownloadComponent,
    SymptompsCheckerComponent,
    LoginComponent,
    BlogVideoCardComponent,
    OurGoalsComponent,
    OurObjectivesComponent,
    BrandPopupComponent,
    WhyChooseUsSectionComponent,
    BookingDoctorModalComponent,
    DoctorCheckoutComponent,
    AppointmentConfirmationComponent,
    TestConfirmationOrderComponent,
    TestBookingReceiptComponent,
    RegisterPatientListComponent,
    TestBookingCardComponent,
    ReportPageComponent,
    HealthPackageCardMiniComponent,
    DiagnosticCardComponent,
    CorporateCardComponent,
    CorporateComponent,
    ManagementTeamCardComponent,
    AboutUsCardComponent,
    SectionLayoutComponent,
    FeedbackComponent,
    TestimonialsComponent,
    TestimonialHorizontalCardComponent,
    TestimonialFormComponent,
    BreadcrumbComponent,
    HealthCommunityComponent,
    CommunityJoinFormComponent,
    NightLabComponent,
    InvestigationCardComponent,
    CorporateEnrollmentFormComponent,
    PackageDetailsComponent,
    PackagePurchaseModalComponent,
    RegisterComponent,
    PatientLoginComponent,
    PatientDashboardComponent,
    BlogDetailsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    UserPanelRoutingModule,
    ReactiveFormsModule,
    ToastrModule.forRoot(),
    NgSelectModule,
    TooltipModule.forRoot(),
    SlickCarouselModule,
    NgPipesModule,
    BsDatepickerModule,
    TranslateModule,
    TabsModule,
    SharedModule,
    RecaptchaModule,
    RecaptchaFormsModule,
  ],
  providers: [
    SeoService,
    { provide: NavigationService },
    { provide: SpecialistListService },
    { provide: CompanyInfoService },
    { provide: ToastrService },
    { provide: JobResolver },
    { provide: BlogResolver },
    { provide: TestsResolver },
    { provide: DepartmentResolver },
    { provide: RECAPTCHA_SETTINGS, useValue: { siteKey: environment.reCaptchaSiteKey } as RecaptchaSettings },
    provideHttpClient(withInterceptorsFromDi()),
  ],
  schemas: [NO_ERRORS_SCHEMA]
})
export class UserPanelModule { }