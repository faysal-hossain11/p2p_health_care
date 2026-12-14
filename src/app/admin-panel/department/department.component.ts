import { Component, OnInit } from '@angular/core';
import { AddDepartmentComponent } from './add-department/add-department.component';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { DepartmentService } from '../_core/service/department.service';
import { CustomizeCookieService } from '../../service/customize-cookie.service';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';
// import { SweetToastService } from '../_core/service/sweet-toast.service';
import 'datatables.net';
import $ from 'jquery';
import { ToastrService } from 'ngx-toastr';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-department',
  templateUrl: './department.component.html',
  styleUrls: ['./department.component.css']
})
export class DepartmentComponent implements OnInit {

  departmentTable: any;
  departmentTableObj: any;
  dataParam: any = {};
  departmentbsModalRef: BsModalRef | undefined;
  departmentObj: any;
  selectedDoctor: any;
  selectedIndex: any;
  doctorObject: any;
  selectedDepartment: any;
  accessToken: any;



  sectionForm!: FormGroup;
  isSubmitting = false;
  isLoading = false;


  constructor(
    private toastr: ToastrService,
    private modalService: BsModalService,
    private departmentService: DepartmentService,
    private cookie : CustomizeCookieService,
    private fb: FormBuilder,
  ) { }

  ngOnInit(): void {
   // let tokenInf: any = localStorage.getItem('tokenInfo');
    this.accessToken = this.cookie.get('accessToken');
    // const tokenInfo = JSON.parse(tokenInf);
    // if (tokenInfo && tokenInfo.accessToken) {
    //   this.accessToken = tokenInfo.accessToken;
    // }
    this.doctorsTableGrid();


    this.buildForm();
    this.loadSectionTitle();
  }

  doctorsTableGrid() {

    let that = this;
    this.departmentTable = $('#departmentTable');
    ($.fn as any).dataTable.ext.errMode = 'none';
    this.departmentTableObj = this.departmentTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: {
        url: this.departmentService.getDepartmentDataTableUrl(),
        type: 'GET',
        data: function (sendData: any) {
          sendData.dataParam = null;
        },
        beforeSend: function (xhr: any) {
          xhr.setRequestHeader('x-access-token', that.accessToken);
          xhr.setRequestHeader('Content-Type', "application/json");
        },
        dataSrc: function (response: any) {
          response.draw = response.obj.draw;
          response.recordsTotal = response.obj.recordsTotal;
          response.recordsFiltered = response.obj.recordsFiltered;
          return response.obj.data;
        },
        error: function (request: any) {
          // console.log('request.responseText', request.responseText);
        }
      },
      'order': [[2, 'asc']],
      columns: [
        {
          title: 'ID',
          data: 'id',
          width: '80px',
          visible: true
        },
        {
          title: 'Dept Code',
          data: 'deptId',
          name: 'deptId',
          width: '120px',
        },
        {
          width: '150px',
          title: 'Logo',
          data: 'logo',
          className: "text-center",
          render: function (data: any) {
            if (data) {
              return '<img src="' + data + '" style="width: 120px!important; height: 50px!important;" class="rounded">';
            } else {
              return '';
            }
          }
        },
        // {
        //   width: '200px',
        //   title: 'Picture',
        //   data: 'photo',
        //   "className": "text-center",
        //   render: function (data: any) {
        //     if (data) {
        //       return '<div><img src="' + data + '" width="120px" height="80px" class="rounded-2 boder avater-patient-list"></div>';
        //     } else {
        //       return '';
        //     }
        //   }
        // },
        {
          title: 'Dept Name',
          data: 'deptName',
          name: 'deptName',
        },
        {
          width: '200px',
          title: 'Slug',
          data: 'slug',
          visible: true
        },
        {
          width: '400px',
          title: 'Short Description',
          data: 'shortDescription',
          render: function (data: any, type: any, row: any) {

            if (data) {
              return `${data?.slice(0, 100)}...`;
            } else {
              return "";
            }
            
          }
        },
        // {
        //   width: '500px',
        //   title: 'Description',
        //   data: 'description',
        //   render: function (data: any, type: any, row: any) {

        //     return `<div class="desc-container">
        //       <div class="description">${data ? data : ''}</div>
        //       <span class="read-more-btn btn btn-link">Read more..</span>
        //     </div>`;
        //   }
        // },
        
        {
          width: '120px',
          className: "text-center status",
          title: 'Status',
          data: 'activeStatus',
          render: function (data: any) {
            if (data == 1) {
              return '<span class="active">Active</span>'
            } else {
              return '<span class="inactive">Inactive </span>'
            }
          }
        },
      ],
      responsive: true,
      select: true,
      autoWidth: true,
      rowCallback: (row: Node, data: any[] | Object) => {
        // $('td', row).bind('click', () => {
        //   that.selecDataRow(data);
        // });

        $(row).off('click').on('click', () => {

          $(this.departmentTable).find('tr.selected').removeClass('selected');

          $(row).addClass('selected');

          this.selecDataRow(data);
        });
        return row;
      }
    });
  }

  selecDataRow(getVal: any) {
    this.selectedDoctor = getVal;
    this.getDepartmentById();
  }

  getDepartmentById() {
    const reqObj = { id: this.selectedDoctor.id };
    this.departmentService.getDepartmentById(reqObj).subscribe(
      res => {
        // console.log(res);

        this.departmentObj = res.data ? res.data : {};

      }
    )
    }

  addDepartmentModal(): void {
    const initialState = {
      selectedDepartment: null,
      token: 'A'
    };
    this.departmentbsModalRef = this.modalService.show(AddDepartmentComponent, { class: 'modal-lg', initialState });
    this.departmentbsModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.departmentTableObj.draw();
        }
      }
    )
  }


  editDepartmentModal(): void {

    if (!this.departmentObj) {
      this.toastr.warning('Please select a Department');
      return;
    }


    const initialState = {
      selectedDepartment: this.departmentObj,
      token: 'E'

    };
    this.departmentbsModalRef = this.modalService.show(AddDepartmentComponent, { class: 'modal-lg', initialState });
    this.departmentbsModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {

          //this.getDepartmentList();
          this.departmentObj = null;
          this.selectedDepartment = null;
          this.selectedIndex = null;

          this.departmentTableObj.draw();

        }
      }
    )
  }

  deleteDepartment() {
      const initialState = {
        title: 'Do you want to delete?',
      };

      if (!this.departmentObj) {
        this.toastr.warning('Please select a Department');
        return;
      }

      if(this.departmentObj){
        this.departmentbsModalRef = this.modalService.show(ConfirmationDialogComponent,{initialState, class: 'modal-md'});

        this.departmentbsModalRef.content.onClose.subscribe((res:any)=>{
          if(res) {
            this.departmentService.delete(this.departmentObj.id).subscribe(
              {
                next:(res) => {
                  if (res.info.success) {
                    
                    this.toastr.success(res.info.message);    
                    //  this.getDepartmentList();
                      this.departmentObj = null;
                      this.selectedDepartment = null;
                      this.selectedIndex = null;
                      this.departmentTableObj.draw();
                      this.departmentObj = null;
                      this.selectedDoctor = null;   
                } else {
                  this.toastr.error("response was not successful",res);
                }

              } , error: (error) => {
                this.toastr.error(res.message);
              }          
          });
      }    
        })
    }
  }



  buildForm(): void {
      this.sectionForm = this.fb.group({
        sectionTitle: ['', [Validators.required, Validators.maxLength(255)]]
      });
    }

    loadSectionTitle(): void {
      this.isLoading = true;

      this.departmentService.getSectionTitle().subscribe({
        next: (res: any) => {
          this.isLoading = false;

          const sectionTitle = res?.data?.sectionTitle || '';

          this.sectionForm.patchValue({
            sectionTitle
          });
        },
        error: (err):any => {
          this.isLoading = false;
          console.error('Get Section Title Error:', err);

          // Swal.fire({
          //   icon: 'error',
          //   title: 'Error',
          //   text: err?.error?.message || 'Failed to load section title'
          // });
        }
      });
    }

    saveSectionTitle(): void {
      if (this.sectionForm.invalid) {
        this.sectionForm.markAllAsTouched();
        return;
      }

      this.isSubmitting = true;

      const payload = {
        deptName: 'Section Title',
        sectionTitle: this.sectionForm.value.sectionTitle?.trim()
      };

      this.departmentService.saveSectionTitle(payload).subscribe({
        next: (res: any) => {
          this.isSubmitting = false;

          // Swal.fire({
          //   icon: 'success',
          //   title: 'Success',
          //   text: res?.message || 'Section title saved successfully'
          // });
        },
        error: (err:any) => {
          this.isSubmitting = false;
          console.error('Save Section Title Error:', err);

          // Swal.fire({
          //   icon: 'error',
          //   title: 'Error',
          //   text: err?.error?.message || 'Failed to save section title'
          // });
        }
      });
    }

    get f() {
      return this.sectionForm.controls;
    }
}
