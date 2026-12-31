// Modules
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EditorModule } from '@tinymce/tinymce-angular';
import { AdminPanelRoutingModule } from './admin-panel-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BsModalService, ModalModule } from 'ngx-bootstrap/modal';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { TabsModule } from 'ngx-bootstrap/tabs';
// import { ToastrModule, ToastrService } from '../../_core/service/sweet-toast.service';

import { TimepickerModule } from 'ngx-bootstrap/timepicker';
import { TypeaheadModule } from 'ngx-bootstrap/typeahead';
import { PopoverModule } from 'ngx-bootstrap/popover';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

// Components
import { AdminProfileComponent } from './admin-profile/admin-profile.component';
import { ApointmentComponent } from './apointment/apointment.component';
import { AddBlogComponent } from './blog/add-blog/add-blog.component';
import { BlogComponent } from './blog/blog.component';
import { DashCommonComponent } from './dash-common/dash-common.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { AddDepartmentComponent } from './department/add-department/add-department.component';
import { DepartmentComponent } from './department/department.component';

import { DoctorDetailsComponent } from './doctor-list/add-doctor/doctor-details/doctor-details.component';
import { PrepareScheduleComponent } from './doctor-list/add-doctor/prepare-schedule/prepare-schedule.component';
import { WorkingHoursComponent } from './doctor-list/add-doctor/working-hours/working-hours.component';
import { DoctorListComponent } from './doctor-list/doctor-list.component';
import { DoctorsScheduleComponent } from './doctors-schedule/doctors-schedule.component';
import { AddFaqComponent } from './faq/add-faq/add-faq.component';
import { FaqComponent } from './faq/faq.component';
import { AddGalleryComponent } from './gallery/add-gallery/add-gallery.component';
import { GalleryComponent } from './gallery/gallery.component';
import { HomeLayoutDashboardComponent } from './home-layout-dashboard/home-layout-dashboard.component';
import { AddLookupComponent } from './lookup/add-lookup/add-lookup.component';
import { LookupComponent } from './lookup/lookup.component';
import { AddFeatureComponent } from './security-settings/features/add-feature/add-feature.component';
import { FeaturesComponent } from './security-settings/features/features.component';
import { AddPermissionComponent } from './security-settings/permission/add-permission/add-permission.component';
import { PermissionComponent } from './security-settings/permission/permission.component';
import { AddUserRoleComponent } from './security-settings/user-role/add-user-role/add-user-role.component';
import { UserRoleComponent } from './security-settings/user-role/user-role.component';
import { UserModalComponent } from './users/user-modal/user-modal.component';
import { UsersComponent } from './users/users.component';


// Services
import { AppointmentService } from '../service/appointment.service';
import { AuthService } from '../service/auth.service';
import { GallaryService } from './_core/service/gallary.service';
import { DoctorService } from './_core/service/doctor.service';


// Others
import { AuthGuard } from '../guards/auth.guard';
import { AppointmentSerializers } from './_core/serializers/appointment.serializer';
import { HTTP_INTERCEPTORS, HttpClientModule, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { CustomizeCookieService } from '../service/customize-cookie.service';
import { LoginComponent } from './login/login.component';
import { TokenInterceptorService } from '../service/token-interceptor.service';
import { AddBannerComponent } from './banner/add-banner/add-banner.component';
import { BannerComponent } from './banner/banner.component';
import { AddLocalManagementComponent } from './local-management/add-local-management/add-local-management.component';
import { LocalManagementComponent } from './local-management/local-management.component';
import { AddPopupComponent } from './popup/add-popup/add-popup.component';
import { PopupComponent } from './popup/popup.component';
import { AddServiceComponent } from './service/add-service/add-service.component';
import { ServiceComponent } from './service/service.component';
import { AddSpecialityComponent } from './speciality/add-speciality/add-speciality.component';
import { SpecialityComponent } from './speciality/speciality.component';
import { AddDoctorComponent } from './doctor-list/add-doctor/add-doctor.component';
import { DoctorBasicComponent } from './doctor-list/add-doctor/doctor-basic/doctor-basic.component';
// import { SweetToastService } from './_core/service/sweet-toast.service';
import { DashFooterComponent } from './dash-common/dash-footer/dash-footer.component';
import { LeftSidebarComponent } from './dash-common/left-sidebar/left-sidebar.component';
import { TopNavComponent } from './dash-common/top-nav/top-nav.component';
import { AdminPanelComponent } from './admin-panel.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { CareerComponent } from './career/career.component';
import { AddCareerComponent } from './career/add-career/add-career.component';
import { JobApplicationsComponent } from './job-applications/job-applications.component';
import { InternApplicationsComponent } from './intern-applications/intern-applications.component';
import { OurBranchComponent } from './our-branch/our-branch.component';
import { AddOurBranchComponent } from './our-branch/add-our-branch/add-our-branch.component';
import { ToastrModule, ToastrService } from 'ngx-toastr';
import { CompnayInfoComponent } from './compnay-info/compnay-info.component';
import { AddCompnayInfoComponent } from './compnay-info/add-compnay-info/add-compnay-info.component';
import { OverviewComponent } from './company/overview/overview.component';
import { OurMissionComponent } from './company/our-mission/our-mission.component';
import { OurVisionComponent } from './company/our-vision/our-vision.component';
import { OurObjectivesComponent } from './company/our-objectives/our-objectives.component';
import { OurGoalsComponent } from './company/our-goals/our-goals.component';
import { OrganizationProfileComponent } from './company/organization-profile/organization-profile.component';
import { SharedModule } from '../shared/shared.module';
import { PackageComponent } from './package/package.component';
import { AddPackageComponent } from './package/add-package/add-package.component';
import { TestimonialComponent } from './testimonial/testimonial.component';
import { AddTestimonialComponent } from './testimonial/add-testimonial/add-testimonial.component';
import { CertificateComponent } from './certificate/certificate.component';
import { AddCertificateComponent } from './certificate/add-certificate/add-certificate.component';
import { OurValuesComponent } from './company/our-values/our-values.component';
import { OurPromisesComponent } from './company/our-promises/our-promises.component';
import { PatientRightsComponent } from './company/patient-rights/patient-rights.component';
import { StaffRightsComponent } from './company/staff-rights/staff-rights.component';
import { HowWeWorkComponent } from './company/how-we-work/how-we-work.component';
import { WhatsNextComponent } from './company/whats-next/whats-next.component';
import { LogoStoryComponent } from './company/logo-story/logo-story.component';
import { WhyChooseUsComponent } from './company/why-choose-us/why-choose-us.component';
import { OurTechnologyAndEquipmentComponent } from './company/our-technology-and-equipment/our-technology-and-equipment.component';
import { KeyPointsComponent } from './company/_shared/key-points/key-points.component';
import { PatientFeedbackComponent } from './patient-feedback/patient-feedback.component';
import { CorporateEnrollmentComponent } from './corporate-enrollment/corporate-enrollment.component';
import { PatientUsersComponent } from './patient-users/patient-users.component';
import { HealthCommunityAdminComponent } from './health-community/health-community.component';
import { NightLabComponent } from './company/night-lab/night-lab.component';
import { ContactFormComponent } from './contact-form/contact-form.component';
import { OrganizationComponent } from './organization/organization.component';



@NgModule({
  declarations: [
    AdminPanelComponent,
    DashCommonComponent,
    DashboardComponent,
    HomeLayoutDashboardComponent,
    LeftSidebarComponent,
    TopNavComponent,
    DoctorListComponent,
    AddDoctorComponent,
    DoctorBasicComponent,
    DoctorDetailsComponent,
    DepartmentComponent,
    AddDepartmentComponent,
    GalleryComponent,
    AddGalleryComponent,
    WorkingHoursComponent,
    LookupComponent,
    AddLookupComponent,
    FaqComponent,
    AddFaqComponent,
    BlogComponent,
    AddBlogComponent,
    PrepareScheduleComponent,
    DoctorsScheduleComponent,
    AdminProfileComponent,
    UsersComponent,
    UserModalComponent,
    UserRoleComponent,
    PermissionComponent,
    ApointmentComponent,
    AddUserRoleComponent,
    FeaturesComponent,
    AddFeatureComponent,
    AddPermissionComponent,
    SpecialityComponent,
    AddSpecialityComponent,
    BannerComponent,
    AddBannerComponent,
    ServiceComponent,
    AddServiceComponent,
    PopupComponent,
    AddPopupComponent,
    LocalManagementComponent,
    AddLocalManagementComponent,
    LoginComponent,
    DashFooterComponent,
    CareerComponent,
    AddCareerComponent,
    JobApplicationsComponent,
    InternApplicationsComponent,
    OurBranchComponent,
    AddOurBranchComponent,
    CompnayInfoComponent,
    AddCompnayInfoComponent,
    OverviewComponent,
    OurMissionComponent,
    OurVisionComponent,
    OurObjectivesComponent,
    OurGoalsComponent,
    OrganizationProfileComponent,
    PackageComponent,
    AddPackageComponent,
    TestimonialComponent,
    AddTestimonialComponent,
    CertificateComponent,
    AddCertificateComponent,
    OurValuesComponent,
    OurPromisesComponent,
    PatientRightsComponent,
    StaffRightsComponent,
    HowWeWorkComponent,
    WhatsNextComponent,
    LogoStoryComponent,
    WhyChooseUsComponent,
    OurTechnologyAndEquipmentComponent,
    KeyPointsComponent,
    PatientFeedbackComponent,
    CorporateEnrollmentComponent,
    PatientUsersComponent,
    HealthCommunityAdminComponent,
    NightLabComponent,
    ContactFormComponent,
    OrganizationComponent
  ],
  imports: [
    CommonModule,
    AdminPanelRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    NgSelectModule,
    // ModalModule.forRoot(),
    // ModalModule,
    HttpClientModule,
    TabsModule.forRoot(),
    BsDatepickerModule,
    TimepickerModule.forRoot(),
    TypeaheadModule.forRoot(),
    PopoverModule.forRoot(),
    EditorModule,
    ToastrModule.forRoot(),
    SharedModule
  ],
  exports: [
    EditorModule,
    BsDatepickerModule,
  ],
  providers: [
    BsModalService,
    { provide: ToastrService },
    { provide: AuthGuard },
    { provide: AuthService },
    { provide: AppointmentService},
    { provide: AppointmentSerializers},
    { provide: GallaryService},
    { provide: DoctorService},
    CustomizeCookieService,
    // provideHttpClient(withInterceptorsFromDi()),
    { provide: HTTP_INTERCEPTORS, useClass: TokenInterceptorService, multi: true },
  ]
})
export class AdminPanelModule { }
