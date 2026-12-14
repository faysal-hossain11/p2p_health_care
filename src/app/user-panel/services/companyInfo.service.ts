import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { Observable, throwError } from "rxjs";
import { filter, find, map } from 'rxjs/operators';
import { packageModel } from '../models/packages-model';
import { SymptomCheckRequestModel } from '../models/symptom-checker.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CompanyInfoService {
  assetBaseUrl: string = environment.assetBaseUrl;

  private BASE_URL = `${environment.baseUrl}${environment.resourceApiUrl}`;
  private END_POINT_FREE = `fapi`;


  private _quick_links = this.assetBaseUrl + "assets/json/quick-links.json";
  private _faq_list_url = this.assetBaseUrl + "assets/json/faq.json";
  private _lab_tests_url = this.assetBaseUrl + "assets/json/lab-tests.json";
  private _departments_url = this.assetBaseUrl + "assets/json/departments.json";
  private _service_url = this.assetBaseUrl + "assets/json/hospital-services.json";
  private _reference_lab_url = this.assetBaseUrl + "assets/json/referenceLab.json";
  private _reference_lab_list_url = this.assetBaseUrl + "assets/json/reference-lab-tests.json";
  private _blog_list_url = this.assetBaseUrl + "assets/json/blogs.json";
  private _job_list_url = this.assetBaseUrl + "assets/json/jobs.json";
  private _branch_list_url = this.assetBaseUrl + "assets/json/branches.json";
  private _review_list_url = this.assetBaseUrl + "assets/json/reviews.json";
  private _corporate_list_url = this.assetBaseUrl + "assets/json/corporate-clients.json";

  private _lookup_list_url = this.assetBaseUrl + 'assets/json/lookup-typeName.json'
  private _feature_type_url = this.assetBaseUrl + 'assets/json/feature-type.json';
  private _packageUrl = this.assetBaseUrl + 'assets/json/packages.json';
  private _itemTypeUrl = this.assetBaseUrl + 'assets/json/itemType.json';

  private _days_list = this.assetBaseUrl + 'assets/json/days.json';
  private _specialization_list_url = this.assetBaseUrl + 'assets/json/specialists.json';




  private BANNER_END_POINT = `banner`;
  private BANNER_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.BANNER_END_POINT}/banner-list`;

  private BLOG_END_POINT = `blogs`;
  private VIDEO_PLAY_BY_ID = `${this.BASE_URL}/video/gallary`;
  private BLOG_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.BLOG_END_POINT}/blogs-list`;
  private BLOG_BY_SLUG = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.BLOG_END_POINT}/find-by-slug`;

  // get services from database
  private SERVICE_END_POINT = `services`;
  private SERVICE_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.SERVICE_END_POINT}/service-list`;
  private SERVICE_BY_SLUG = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.SERVICE_END_POINT}/find-by-slug`;

  // get department from database
  private DEPARTMENT_END_POINT = `departments`;
  private DEPARTMENT_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.DEPARTMENT_END_POINT}/department-list`;

  // get branch from database
  private BRANCH_END_POINT = `our-branches`;
  private BRANCH_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.BRANCH_END_POINT}/branch-list`;
  private BRANCH_BY_SLUG = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.BRANCH_END_POINT}/find-by-slug`;

  private CAREER_END_POINT = `career`;
  private CAREER_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.CAREER_END_POINT}/career-list`;
  private CAREER_BY_ID = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.CAREER_END_POINT}/find-by-id`;
  private CAREER_BY_SLUG = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.CAREER_END_POINT}/find-by-slug`;

  private MANAGEMENT_TEAM_END_POINT = `management-team`;
  private MANAGEMENT_TEAM_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.MANAGEMENT_TEAM_END_POINT}/management-team-list`;
  private ORGANIZATION_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/organization/organization-list`;

  private END_POINT = `company-info`;
  private COMPANY_INFO_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.END_POINT}/company-info-list`;

  private PACKAGES_LIST_FAPI = `${this.BASE_URL}/${this.END_POINT_FREE}/packages/package-list`;

  private TESTIMONIAL_END_POINT = `testimonial`;
  private TESTIMONIAL_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.TESTIMONIAL_END_POINT}/testimonial-list`;
  private TESTIMONIAL_SUBMIT_REVIEW = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.TESTIMONIAL_END_POINT}/submit-review`;

  private PATIENT_FEEDBACK_SUBMIT = `${this.BASE_URL}/${this.END_POINT_FREE}/patient-feedback/submit`;
  private CORPORATE_ENROLLMENT_SUBMIT = `${this.BASE_URL}/${this.END_POINT_FREE}/corporate-enrollment/submit`;
  private HEALTH_COMMUNITY_JOIN = `${this.BASE_URL}/${this.END_POINT_FREE}/health-community/join`;

  private GALLARY_END_POINT = `gallery`;
  private GALLERY_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.GALLARY_END_POINT}/gallery-list`;


  private CONTACT_END_POINT = `contact`;
  private CONTACT_LIST = `${this.BASE_URL}/contact-us/data-table-grid`;
  private CONTACT_CREATE = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.CONTACT_END_POINT}/create`;

  private JOB_APPLICATION_CREATE = `${this.BASE_URL}/${this.END_POINT_FREE}/job-applications/create`;
  private INTERN_APPLICATION_CREATE = `${this.BASE_URL}/${this.END_POINT_FREE}/intern-applications/create`;


  // popup list
  private POPUP_END_POINT = `popup`;
  private POPUP_LIST = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.POPUP_END_POINT}/popup-list`;

  // symptom checker
  private ANALYZE_SYMPTOMS_END_POINT = `analyze-symptoms`;
  private CHECK_SYMPTOMS = `${this.BASE_URL}/${this.END_POINT_FREE}/${this.ANALYZE_SYMPTOMS_END_POINT}/check-symptoms`;

  constructor(
    private http: HttpClient
  ) { }

  // get popup list for user interface (UI)
  getPopupList(): Observable<any> {
    return this.http.get<any>(this.POPUP_LIST).pipe(
      map((data: any) => data)
    )
  }

  // analyze symptoms with AI
  checkSymptoms(reqObj: SymptomCheckRequestModel): Observable<any> {
    return this.http.post<any>(this.CHECK_SYMPTOMS, reqObj).pipe(
      map((res: any) => res)
    );
  }

  getGalleryList(): Observable<any> {
    return this.http.get<any>(this.GALLERY_LIST).pipe(
      map((res: any) => res.data)
    );
  }


  getTestimonialList(): Observable<any> {
    return this.http.get<any>(this.TESTIMONIAL_LIST).pipe(
      map((data: any) => data)
    );
  }

  submitPatientTestimonial(payload: {
    name: string;
    phone: string | null;
    rating: number;
    review: string;
  }): Observable<any> {
    return this.http.post<any>(this.TESTIMONIAL_SUBMIT_REVIEW, payload);
  }

  submitPatientFeedback(payload: {
    feedbackType: string;
    serviceUsed: string | null;
    overallExperienceRating: number;
    staffBehaviourRating: number | null;
    serviceTimelinessRating: number | null;
    cleanlinessRating: number | null;
    wouldRecommend: string | null;
    suggestions: string | null;
    patientName: string | null;
    phoneNumber: string | null;
  }): Observable<any> {
    return this.http.post<any>(this.PATIENT_FEEDBACK_SUBMIT, payload);
  }

  submitCorporateEnrollment(payload: {
    organizationName: string;
    organizationType: string | null;
    address: string | null;
    contactPerson: string;
    mobileNumber: string;
    email: string | null;
    totalStaff: string | null;
    maleStaffCount: number | null;
    femaleStaffCount: number | null;
    averageAgeStaff: string | null;
    neededTests: string | null;
    preferredDate: string | null;
    howDidYouHear: string | null;
    anythingElse: string | null;
    meetingDate: string | null;
    convenientTime: string | null;
    meetingType: string | null;
  }): Observable<any> {
    return this.http.post<any>(this.CORPORATE_ENROLLMENT_SUBMIT, payload);
  }

  joinHealthCommunity(payload: {
    name: string;
    mobile: string;
    email: string | null;
    topic: string | null;
    question: string | null;
  }): Observable<any> {
    return this.http.post<any>(this.HEALTH_COMMUNITY_JOIN, payload);
  }


  getQuickLinks(): Observable<any> {
    return this.http.get<any>(this._quick_links).pipe(
      map((data: any) => data)
    );
  }

  getFaqFromJson(): Observable<any> {
    return this.http.get<any>(this._faq_list_url).pipe(
      map((data: any) => data)
    );
  }


  getCorporateClientsFromJson(): Observable<any> {
    return this.http.get<any>(this._corporate_list_url).pipe(
      map((data: any) => data)
    );
  }






  // get company info list from database
  getCompanyInfoList(reqObj: any): Observable<any> {
    return this.http.get<any>(this.COMPANY_INFO_LIST, reqObj).pipe(
      map((res: any) => {
        return res
      })
    );
  }


  // get management team list from database
  getManagementTeamList(): Observable<any> {
    return this.http.get<any>(this.MANAGEMENT_TEAM_LIST).pipe(
      map((data: any) => data)
    );
  }

  getOrganizationList(): Observable<any> {
    return this.http.get<any>(this.ORGANIZATION_LIST);
  }

  // get career list from database
  getCareerList(): Observable<any> {
    return this.http.get<any>(this.CAREER_LIST).pipe(
      map((data: any) => data)
    );
  }

  // career details by id
  getCareerById(id: any): Observable<any> {
    return this.http.post(this.CAREER_BY_ID, { id }).pipe(
      map((res: any) => res.data)
    );
  }

  getCareerBySlug(slug: any): Observable<any> {
    return this.http.post(this.CAREER_BY_SLUG, { slug }).pipe(
      map((res: any) => res.data)
    );
  }

  createJobApplication(application: FormData): Observable<any> {
    return this.http.post<any>(this.JOB_APPLICATION_CREATE, application).pipe(
      map((res: any) => res)
    );
  }

  createInternApplication(application: FormData): Observable<any> {
    return this.http.post<any>(this.INTERN_APPLICATION_CREATE, application).pipe(
      map((res: any) => res)
    );
  }


  // get branch list from database
  getBranchList(): Observable<any> {
    return this.http.get<any>(this.BRANCH_LIST).pipe(
      map((data: any) => data)
    );
  }

  getBranchBySlug(slug: string): Observable<any> {
    return this.http.post<any>(this.BRANCH_BY_SLUG, { slug }).pipe(
      map((data: any) => data)
    );
  }


  // get department list from database
  getDepartmentList(): Observable<any> {
    return this.http.get<any>(this.DEPARTMENT_LIST).pipe(
      map((data: any) => data)
    );
  }


  // get Services list from database
  getServiceList(): Observable<any> {
    return this.http.get<any>(this.SERVICE_LIST).pipe(
      map((data: any) => data)
    );
  }

  getBlogsList(): Observable<any> {
    return this.http.get<any>(this.BLOG_LIST).pipe(
      map((data: any) => data)
    );
  }

  playVideoById(_reqParama: any): any {
    return this.VIDEO_PLAY_BY_ID + '/' + _reqParama.videoName;
  }


  getBlogBySlug(slug: string): Observable<any> {
    return this.http.post<any>(this.BLOG_BY_SLUG, { slug }).pipe(
      map((res: any) => res?.data)
    );
  }

  getBannerList(): Observable<any> {
    return this.http.get<any>(this.BANNER_LIST).pipe(
      map((data: any) => data)
    );
  }

  // Lab Tests ====
  getLabTestsList(): Observable<any> {
    return this.http.get<any>(this._lab_tests_url).pipe(
      map((data: any) => data)
    );
  }

  getLabTestById(id: number): Observable<any> {
    return this.http.get<any>(this._lab_tests_url).pipe(
      map((data: any) => {
        return data.find((item: any) => Number(item.id) === id)
      })
    );
  }

  // for test 
  getLabTestByTitle(title: string): Observable<any> {
    return this.http.get<any>(this._lab_tests_url).pipe(
      map((data: any) => {
        return data.find((item: any) => String(item.route) === String(title))
      })
    );
  }






  // departments ====
  getDepartmentListFromJson(): Observable<any> {
    return this.http.get<any>(this._departments_url).pipe(
      map((data: any) => data)
    );
  }

  getDeptById(id: number): Observable<any> {
    return this.http.get<any>(this._departments_url).pipe(
      map((data: any) => {
        return data.find((item: any) => Number(item.id) === id)
      })
    );
  }

  // department by title
  getDeptByTitle(title: string): Observable<any> {
    return this.http.get<any>(this._departments_url).pipe(
      map((data: any) => {
        return data.find((item: any) => String(item.route) === String(title))
      })
    );
  }






  // Services ====
  // getServiceList(): Observable<any> {
  //   return this.http.get<any>(this._service_url).pipe(
  //     map((data: any) => data)
  //   );
  // }

  getServiceById(id: number): Observable<any> {
    return this.http.get<any>(this._service_url).pipe(
      map((data: any) => {
        return data.find((item: any) => Number(item.id) === id)
      })
    );
  }

  // getServiceBySlug(slug: string): Observable<any> {
  //   return this.http.post<any>(this.SERVICE_BY_SLUG, { slug }).pipe(
  //     map((data: any) => {  
  //       return data.find((item: any) => String(item.route) === String(slug))
  //     })
  //   );
  // }
  getServiceBySlug(slug: string): Observable<any> {
    return this.http.post<any>(this.SERVICE_BY_SLUG, { slug }).pipe(
      map((res: any) => res?.data)
    );
  }

  getServiceByTitle(title: string): Observable<any> {
    return this.http.get<any>(this._service_url).pipe(
      map((data: any) => {
        return data.find((item: any) => String(item.route) === String(title))
      })
    );
  }






  // Reference Lab
  getReferenceLab(): Observable<any> {
    return this.http.get<any>(this._reference_lab_url).pipe(
      map((data: any) => data)
    );
  }

  // ReferenceLab List ====
  getReferenceLabList(): Observable<any> {
    return this.http.get<any>(this._reference_lab_list_url).pipe(
      map((data: any) => data)
    );
  }

  getReferenceLabById(id: number): Observable<any> {
    return this.http.get<any>(this._reference_lab_list_url).pipe(
      map((data: any) => {
        return data.find((item: any) => Number(item.id) === id)
      })
    );
  }

  // reference lab title
  getReferenceLabByTitle(title: string): Observable<any> {
    return this.http.get<any>(this._reference_lab_list_url).pipe(
      map((data: any) => {
        return data.find((item: any) => String(item.route) === String(title))
      })
    );
  }






  // Blogs List ====
  // getBlogList():Observable<any>{
  //   return this.http.get<any>(this._blog_list_url).pipe(
  //     map((data: any) => data)
  //   );
  // }
  // getSpecificBlog(id:number):Observable<any>{
  //   return this.http.get<any>(this._blog_list_url).pipe(
  //     map((data: any) => {
  //      return data.blogs.find((item:any) => Number(item.id) === id)
  //     })
  //   );
  // }






  // Job List ====
  getJobList(): Observable<any> {
    return this.http.get<any>(this._job_list_url).pipe(
      map((data: any) => data)
    );
  }
  // getSpecificJob(slug: string): Observable<any> {
  //   return this.http.get<any>(this._job_list_url).pipe(
  //     map((data: any) => {
  //       return data.jobs.find((item: any) => item.route === slug)
  //     })
  //   );
  // }
  getSpecificJob(slug: string): Observable<any> {
    return this.http.get<any>(this.CAREER_LIST).pipe(
      map((res: any) => {
        const jobs = res?.data?.rows || [];
        return jobs.find((item: any) => String(item.slug) === String(slug));
      })
    );
  }

  // jobs title
  getSpecificJobTitle(title: string): Observable<any> {
    return this.http.get<any>(this._job_list_url).pipe(
      map((data: any) => {
        return data.jobs.find((item: any) => String(item.route) === String(title))
      })
    );
  }






  // Branch List ====
  // getBranchList(): Observable<any> {
  //   return this.http.get<any>(this._branch_list_url).pipe(
  //     map((data: any) => data)
  //   );
  // }






  // Review List ====
  getReviewList(): Observable<any> {
    return this.http.get<any>(this._review_list_url).pipe(
      map((data: any) => data)
    );
  }

  getLookupType(): Observable<any> {
    return this.http.get<any>(this._lookup_list_url).pipe(
      map((data: any) => data)
    );

  }

  // Features ====
  getFetureType(): Observable<any> {
    return this.http.get<any>(this._feature_type_url).pipe(
      map((data: any) => data)
    );
  }






  // Package Info ====
  getPackagesFromJson(): Observable<any> {
    return this.http.get<packageModel[]>(this._packageUrl);
  }

  // User panel packages (dynamic) ===
  // Backend: GET /fapi/packages/package-list


  getPackagesFromApi(): Observable<any> {
    return this.http.get<any>(this.PACKAGES_LIST_FAPI);
  }

  getItemType(): Observable<any> {
    return this.http.get<any>(this._itemTypeUrl).pipe(
      map((data: any) => data)
    );
  }




  // this method is for header navigation banner footer and themes
  getCompanyVariable(): Observable<any> {
    return this.http.get<any>('./assets/json/companyVariables.json').pipe(
      map((data: any) => data)
    );
  }





  // Blogs ================

  getBlogs(): Observable<any> {
    return this.http.get<any>(`${this._blog_list_url}`);
  }

  async getBlogList(): Promise<any> {
    return new Promise((resolve, reject) => {
      return this.http.get(this._blog_list_url)
        // .pipe( map( data => new BlogsResponse(data) ) ) // for converting data into model class
        .subscribe({
          next: res => {

            // console.log("res", res)
            resolve(res);
          },
          error: error => {
            // console.log(error);
            reject(error);
          },
          complete() { },
        })
    });
  }

  // Get Blog detail by id
  async getSpecificBlog(id: Number): Promise<any> {
    return new Promise((resolve, reject) => {

      return this.http.get<any>(`${this._blog_list_url}`)
        // return this.http.get<any>( `${this._blog_list_url}/${id}` )
        .subscribe({

          next: res => {

            const blog = res.blogs.find((item: any) => Number(item.id) === Number(id));
            resolve(blog);

          },
          error: error => {

            // console.log(error);
            reject(error);

          },
          complete() { },

        })
    });
  }

  // this is the blog title
  async getSpecificBlogTitle(title: string): Promise<any> {
    return new Promise((resolve, reject) => {

      return this.http.get<any>(`${this._blog_list_url}`)
        .subscribe({

          next: res => {

            const blog = res.blogs.find((item: any) => String(item.route) === String(title));
            resolve(blog);

          },
          error: error => {

            // console.log(error);
            reject(error);

          },
          complete() { },

        })
    });
  }



  // this code for doctors list
  getDoctorsList(): Observable<any> {
    return this.http.get<any>(`${this._specialization_list_url}`);
  }

  getWeekDays(): Observable<any> {
    return this.http.get<any>(this._days_list).pipe(
      map((data: any) => data)
    );
  }

  //Specialization List Api ===
  getSpecializationList(url: any): Observable<any> {
    const urls = Array.isArray(url) ? url : url?.urls;
    const specializationConfig = urls?.find((entry: any) => entry?.id === 13);
    const baseurl = specializationConfig?.baseurl;
    const apiStarturl = specializationConfig?.apiStarturl;

    if (!baseurl || !apiStarturl) {
      return throwError(() => new Error('Specialization list API URL is missing from urls.json'));
    }

    return this.http.get<any>(`${baseurl}${apiStarturl}`).pipe(
      map((data: any) => data)
    );
  }


  getPackageList(starNo: number, lengthNo: number, searchval: string, urlObj: any): Observable<any> {

    const port = urlObj[13]?.baseurl;
    const itemTypeNo = urlObj[13]?.itemTypeNo;
    const apiStartUrl = urlObj[13]?.apiStarturl;
    const endurl = `start=${starNo}&length=${lengthNo}&search%5Bvalue%5D=${searchval}&search%5Bregex%5D=false&itemTypeNo=${itemTypeNo}&_=1727347194501`;

    const fullurl = `${port}${apiStartUrl}${endurl}`;

    return this.http.get<any>(fullurl);
  }


  getItemGrid(url: string, reqObj: any): Observable<any> {
    return this.http.post<any>(url, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }


  getContactMessageGrid(): any {
    return this.CONTACT_LIST;
  }


  sendContactMessage(reqObj: any): Observable<any> {
    return this.http.post<any>(this.CONTACT_CREATE, reqObj)
      .pipe(
        map((res: any) => {
          return res
        })
      );
  }












  private getStoredUrls() {
    const data = localStorage.getItem('urls');
    return data ? JSON.parse(data) : null;
  }

  getOnlineDepartmentList(): Observable<any> {
    // return this.http.get<any>(this.DEPARTMENT_LIST).pipe(
    //   map((data: any) => data)
    // );
    const data = this.getStoredUrls();
    const url = data?.[13]?.href;

    if (!url) {
      return throwError(() => new Error('Online department list API URL is missing from urls.json'));
    }

    return this.http.get<any>(url).pipe(map((data: any) => data));
  }



    getDoctorScheduleWithRange(reqObj: any) {
    const data = this.getStoredUrls();
    // console.log("data.urls[8].href", data[8]?.href);
    return this.http.post<any>(data[8].href, reqObj).pipe(map((data: any) => data));
    // return this.http.post<any>(this._get_doctor_schedule_range, reqObj).pipe(map((data: any) => data));
  }


    getDoctorInfo(reqObj: any, urls: any) {
    // console.log("fullurl", urls[6]?.href + reqObj.doctorNo);
    const fullurl = urls[6]?.href + reqObj.doctorNo;
    if(urls){
      return this.http.get<any>(fullurl).pipe(map((data: any) => data));
    }
    else{
      console.error("urls is undefined or null");
      return new Observable<any>((observer) => {
        observer.error("urls is undefined or null");
      });
    }
    // return this.http.post<any>(this._get_doctorby_no, reqObj).pipe(map((data: any) => data));
  }



}
