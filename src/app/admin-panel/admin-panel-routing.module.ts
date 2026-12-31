import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '../guards/auth.guard';
import { AdminProfileComponent } from './admin-profile/admin-profile.component';
import { ApointmentComponent } from './apointment/apointment.component';
import { BlogComponent } from './blog/blog.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { DepartmentComponent } from './department/department.component';
import { DoctorListComponent } from './doctor-list/doctor-list.component';
import { DoctorsScheduleComponent } from './doctors-schedule/doctors-schedule.component';
import { FaqComponent } from './faq/faq.component';
import { GalleryComponent } from './gallery/gallery.component';
import { HomeLayoutDashboardComponent } from './home-layout-dashboard/home-layout-dashboard.component';
import { LookupComponent } from './lookup/lookup.component';
import { FeaturesComponent } from './security-settings/features/features.component';
import { PermissionComponent } from './security-settings/permission/permission.component';
import { UserRoleComponent } from './security-settings/user-role/user-role.component';
import { UsersComponent } from './users/users.component';
import { AdminPanelComponent } from './admin-panel.component';
import { BannerComponent } from './banner/banner.component';
import { LocalManagementComponent } from './local-management/local-management.component';
import { PopupComponent } from './popup/popup.component';
import { ServiceComponent } from './service/service.component';
import { SpecialityComponent } from './speciality/speciality.component';
import { CareerComponent } from './career/career.component';
import { JobApplicationsComponent } from './job-applications/job-applications.component';
import { InternApplicationsComponent } from './intern-applications/intern-applications.component';
import { OurBranchComponent } from './our-branch/our-branch.component';
import { CompnayInfoComponent } from './compnay-info/compnay-info.component';
import { OverviewComponent } from './company/overview/overview.component';
import { OurMissionComponent } from './company/our-mission/our-mission.component';
import { OurVisionComponent } from './company/our-vision/our-vision.component';
import { OurGoalsComponent } from './company/our-goals/our-goals.component';
import { OurObjectivesComponent } from './company/our-objectives/our-objectives.component';
import { OrganizationProfileComponent } from './company/organization-profile/organization-profile.component';
import { PackageComponent } from './package/package.component';
import { TestimonialComponent } from './testimonial/testimonial.component';
import { OurValuesComponent } from './company/our-values/our-values.component';
import { OurPromisesComponent } from './company/our-promises/our-promises.component';
import { PatientRightsComponent } from './company/patient-rights/patient-rights.component';
import { StaffRightsComponent } from './company/staff-rights/staff-rights.component';
import { HowWeWorkComponent } from './company/how-we-work/how-we-work.component';
import { WhatsNextComponent } from './company/whats-next/whats-next.component';
import { LogoStoryComponent } from './company/logo-story/logo-story.component';
import { OurTechnologyAndEquipmentComponent } from './company/our-technology-and-equipment/our-technology-and-equipment.component';
import { WhyChooseUsComponent } from './company/why-choose-us/why-choose-us.component';
import { PatientFeedbackComponent } from './patient-feedback/patient-feedback.component';
import { CorporateEnrollmentComponent } from './corporate-enrollment/corporate-enrollment.component';
import { PatientUsersComponent } from './patient-users/patient-users.component';
import { HealthCommunityAdminComponent } from './health-community/health-community.component';
import { NightLabComponent } from './company/night-lab/night-lab.component';
import { ContactFormComponent } from './contact-form/contact-form.component';
import { OrganizationComponent } from './organization/organization.component';

const routes: Routes = [

	{
		path: '',
		component: HomeLayoutDashboardComponent,
		canActivate: [AuthGuard],
		children: [
			{ path: 'dashboard-layout', component: DashboardComponent },
			// { path: 'doctors-list', component: DoctorListComponent },
			{ path: 'department', component: DepartmentComponent },
			{ path: 'our-branch', component: OurBranchComponent },
			// { path: 'speciality', component: SpecialityComponent },
			{ path: 'gallery', component: GalleryComponent },
			{ path: 'lookup', component: LookupComponent },
			{ path: 'faq', component: FaqComponent },
			{ path: 'blogs', component: BlogComponent },
			// { path: 'doctors-schedule', component: DoctorsScheduleComponent },
			{ path: 'admin-profile', component: AdminProfileComponent },
			{ path: 'users', component: UsersComponent },
			{ path: 'role', component: UserRoleComponent },
			{ path: 'permission', component: PermissionComponent },
			// { path: 'appointment', component: ApointmentComponent },
			{ path: 'features', component: FeaturesComponent },
			// { path: 'items', component: ItemsComponent },
			// { path: 'packages', component: PackagesComponent },
			{ path: 'banner', component: BannerComponent },
			{ path: 'services', component: ServiceComponent },
			{ path: 'popup', component: PopupComponent },
			{ path: 'local-management', component: LocalManagementComponent },
			{ path: 'career', component: CareerComponent },
			{ path: 'job-applications', component: JobApplicationsComponent },
			{ path: 'intern-applications', component: InternApplicationsComponent },
			{ path: 'packages', component: PackageComponent },
			{ path: 'testimonial', component: TestimonialComponent },
			{ path: 'patient-users', component: PatientUsersComponent },
			{ path: 'patient-feedback', component: PatientFeedbackComponent },
			{ path: 'corporate-enrollment', component: CorporateEnrollmentComponent },
			{ path: 'health-community', component: HealthCommunityAdminComponent },
			{ path: 'night-lab', component: NightLabComponent },
			{ path: 'contact-form', component: ContactFormComponent },

			{ path: 'company-info', component: OrganizationProfileComponent },
			{ path: 'organization', component: OrganizationComponent },
			{ path: 'company/overview', component: OverviewComponent },
			{ path: 'company/mission', component: OurMissionComponent },
			{ path: 'company/vision', component: OurVisionComponent },
			{ path: 'company/goals', component: OurGoalsComponent },
			{ path: 'company/objectives', component: OurObjectivesComponent },
			{ path: 'company/values', component: OurValuesComponent },
			{ path: 'company/our-promises', component: OurPromisesComponent },
			{ path: 'company/patient-rights', component: PatientRightsComponent },
			{ path: 'company/staff-rights', component: StaffRightsComponent },
			{ path: 'company/how-we-work', component: HowWeWorkComponent },
			{ path: 'company/whats-next', component: WhatsNextComponent },
			{ path: 'company/logo-story', component: LogoStoryComponent },
			{ path: 'company/our-technology', component: OurTechnologyAndEquipmentComponent },
			{ path: 'company/why-choose-us', component: WhyChooseUsComponent },

			{ path: '', redirectTo: 'dashboard-layout', pathMatch: 'full' },
			{ path: '**', redirectTo: 'dashboard-layout', pathMatch: 'full' },
		]
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class AdminPanelRoutingModule { }
