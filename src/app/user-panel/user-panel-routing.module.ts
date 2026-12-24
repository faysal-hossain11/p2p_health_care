import { NgModule } from "@angular/core";
import { Routes, RouterModule } from "@angular/router";
import { HomeLayoutComponent } from "./home-layout/home-layout.component";
import { HomeComponent } from "./pages/home/home.component";
import { AboutUsComponent } from "./pages/about-us/about-us.component";
import { CompanyComponent } from "./pages/about-us/company/company.component";
import { MissionComponent } from "./pages/about-us/mission/mission.component";
import { ValuesComponent } from "./pages/about-us/values/values.component";
import { VisionComponent } from "./pages/about-us/vision/vision.component";
import { WhyChooseUsComponent } from "./pages/about-us/why-choose-us/why-choose-us.component";
import { AppointmentComponent } from "./pages/appointment/appointment.component";
import { CareerDetailsComponent } from "./pages/career/career-details/career-details.component";
import { CareerComponent } from "./pages/career/career.component";
import { ContactUsComponent } from "./pages/contact-us/contact-us.component";
import { DepartmentDetailsComponent } from "./pages/departments/department-details/department-details.component";
import { DepartmentsComponent } from "./pages/departments/departments.component";
import { DoctorDetailsComponent } from "./pages/doctors/doctor-details/doctor-details.component";
import { DoctorsComponent } from "./pages/doctors/doctors.component";
import { FaqComponent } from "./pages/faq/faq.component";
import { GalleryComponent } from "./pages/gallery/gallery.component";
import { PackagesComponent } from "./pages/packages/packages.component";
import { PackageDetailsComponent } from "./pages/package-details/package-details.component";
import { PrivacyPolicyComponent } from "./pages/privacy-policy/privacy-policy.component";
import { ServiceDetailsComponent } from "./pages/services/service-details/service-details.component";
import { ServicesComponent } from "./pages/services/services.component";
import { TermsConditionsComponent } from "./pages/terms-conditions/terms-conditions.component";
import { BlogsComponent } from "./pages/blogs/blogs.component";
import { BlogDetailsComponent } from "./pages/blog-details/blog-details.component";
import { ReportDownloadComponent } from "./pages/report-download/report-download.component";
import { SymptompsCheckerComponent } from "./pages/symptomps-checker/symptomps-checker.component";
import { LoginComponent } from "./pages/login/login.component";
import { RegisterComponent } from "./pages/register/register.component";
import { PatientLoginComponent } from "./pages/patient-login/patient-login.component";
import { PatientDashboardComponent } from "./pages/patient-dashboard/patient-dashboard.component";
import { patientAuthGuard } from "../guards/patient-auth.guard";
import { AppointmentConfirmationComponent } from "./pages/doctors/appointment-confirmation/appointment-confirmation.component";
import { TestBookingComponent } from "./pages/book-test/book-test.component";
import { ReportPageComponent } from "./pages/report-page/report-page.component";
import { CorporateComponent } from "./pages/corporate/corporate.component";
import { FeedbackComponent } from "./pages/feedback/feedback.component";
import { TestimonialsComponent } from "./pages/testimonials/testimonials.component";
import { HealthCommunityComponent } from "./pages/health-community/health-community.component";
import { NightLabComponent } from "./pages/night-lab/night-lab.component";




const routes: Routes = [
  {
    path: 'admin-login',
    component: LoginComponent,
  },
 {
    path: '',
    component: HomeLayoutComponent,
    children: [
      { path: 'home', component: HomeComponent },
      { path: 'register', component: RegisterComponent },
      { path: 'login', component: PatientLoginComponent },

      // Patient portal (signed-in patients only)
      { path: 'patient', redirectTo: 'patient/profile', pathMatch: 'full' },
      { path: 'patient/dashboard', redirectTo: 'patient/profile', pathMatch: 'full' },
      { path: 'patient/profile', component: PatientDashboardComponent, canActivate: [patientAuthGuard], data: { tab: 'profile' } },
      { path: 'patient/bookings', component: PatientDashboardComponent, canActivate: [patientAuthGuard], data: { tab: 'bookings' } },
      { path: 'patient/appointments', component: PatientDashboardComponent, canActivate: [patientAuthGuard], data: { tab: 'appointments' } },
      { path: 'patient/reports', component: PatientDashboardComponent, canActivate: [patientAuthGuard], data: { tab: 'reports' } },
      { path: 'patient/trends', component: PatientDashboardComponent, canActivate: [patientAuthGuard], data: { tab: 'trends' } },
      
      // About Us Section
      { path: 'about', component: AboutUsComponent },
      { path: 'about/company', component: CompanyComponent },
      { path: 'about/why-choose', component: WhyChooseUsComponent },
      { path: 'about/values', component: ValuesComponent },
      { path: 'about/mission', component: MissionComponent },
      { path: 'about/vision', component: VisionComponent },

      // Blogs
      { path: 'blogs', component: BlogsComponent },
      { path: 'blog/:slug', component: BlogDetailsComponent },
      { path: 'blogs/:slug', component: BlogDetailsComponent },

      // Services
      { path: 'services', component: ServicesComponent },
      { path: 'services/:slug', component: ServiceDetailsComponent },

      // Departments
      { path: 'departments', component: DepartmentsComponent },
      { path: 'departments/:slug', component: DepartmentDetailsComponent },

      // Doctors
      { path: 'doctors', component: DoctorsComponent },
      { path: 'doctors/:slug', component: DoctorDetailsComponent },

      // Other Pages
      { path: 'packages', component: PackagesComponent },
      { path: 'packages/:packageNo', component: PackageDetailsComponent },
      { path: 'gallery', component: GalleryComponent },
      { path: 'contact-us', component: ContactUsComponent },
      { path: 'corporate', component: CorporateComponent },
      { path: 'appointment', component: AppointmentComponent },
      { path: 'faq', component: FaqComponent },
      
      // Careers
      { path: 'career', component: CareerComponent },
      { path: 'career/:slug', component: CareerDetailsComponent },

      // Legal
      { path: 'privacy-policy', component: PrivacyPolicyComponent },
      { path: 'terms-conditions', component: TermsConditionsComponent },


      { path: 'book', component: TestBookingComponent },
      { path: 'report', component: ReportPageComponent },
      { path: 'symptom-checker', component: SymptompsCheckerComponent },
      { path: 'contact', component: ContactUsComponent },
      {
        path: 'appointment-confirmation',
        component: AppointmentConfirmationComponent,
      },
      { path: 'feedback', component: FeedbackComponent},
      { path: 'testimonial', component: TestimonialsComponent},
      { path: 'community', component: HealthCommunityComponent},
      { path: 'night-lab', component: NightLabComponent},

      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ],
  },
  
];
// { path: '', redirectTo: 'home', pathMatch: 'full' },

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UserPanelRoutingModule { }
