import { Component, OnInit } from '@angular/core';
import { DepartmentService } from '../_core/service/department.service';
import { ServicesService } from '../_core/service/services.service';
import { DoctorService } from '../_core/service/doctor.service';
import { OurBranchService } from '../_core/service/our-branch.service';
import { BlogsService } from '../_core/service/blogs.service';
import { PatientUserService } from '../_core/service/patient-user.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  totalDepartments = 0;
  totalServices = 0;
  totalDoctors = 0;
  totalBranches = 0;
  totalBlogs = 0;
  totalPatientUsers: number | null = null;

  constructor(
    private departmentService: DepartmentService,
    private servicesService: ServicesService,
    private doctorService: DoctorService,
    private branchService: OurBranchService,
    private blogsService: BlogsService,
    private patientUserService: PatientUserService
  ) { }

  ngOnInit(): void {
    this.loadDashboardCounts();
  }

  private loadDashboardCounts(): void {
    // These endpoints are based on existing "list/grid" service calls.
    // If backend returns a different shape, update the mapping in the subscribe blocks.

    this.departmentService.getDepartmentList().subscribe({
      next: (res: any) => {
        

        this.totalDepartments = res?.data?.count ? res?.data?.count : 0;
        // const rows = res?.data?.rows ?? res?.data ?? [];
        // this.totalDepartments = Array.isArray(rows) ? rows.length : (res?.data?.recordsTotal ?? 0);
      },
      error: () => this.totalDepartments = 0
    });

    this.servicesService.getList().subscribe({
      next: (res: any) => {
        
        this.totalServices = res?.data?.count ? res?.data?.count : 0;

        // const rows = res?.data?.rows ?? res?.data ?? [];
        // this.totalServices = Array.isArray(rows) ? rows.length : (res?.data?.recordsTotal ?? 0);
      },
      error: () => this.totalServices = 0
    });

    this.doctorService.findDoctorLists({}).subscribe({
      next: (res: any) => {
        // console.log("loadDashboardCounts doctor: ", res)
        const rows = res?.data?.rows ?? res?.data ?? res?.obj?.data ?? [];
        this.totalDoctors = Array.isArray(rows) ? rows.length : (res?.data?.recordsTotal ?? res?.obj?.recordsTotal ?? 0);
      },
      error: () => this.totalDoctors = 0
    });

    this.branchService.getGrid({ moduleNo: 2 }).subscribe({
      next: (res: any) => {
        const rows = res?.data?.rows ?? res?.data ?? res?.obj?.data ?? [];
        this.totalBranches = Array.isArray(rows) ? rows.length : (res?.data?.recordsTotal ?? res?.obj?.recordsTotal ?? 0);
      },
      error: () => this.totalBranches = 0
    });

    this.patientUserService.getCount().subscribe({
      next: (count) => this.totalPatientUsers = count,
      error: () => this.totalPatientUsers = null
    });

    this.blogsService.getGrid({}).subscribe({
      next: (res: any) => {
        const rows = res?.data ?? res?.obj?.data ?? res?.data?.rows ?? [];
        this.totalBlogs = Array.isArray(rows) ? rows.length : (res?.obj?.recordsTotal ?? res?.data?.recordsTotal ?? 0);
      },
      error: () => this.totalBlogs = 0
    });
  }
}

