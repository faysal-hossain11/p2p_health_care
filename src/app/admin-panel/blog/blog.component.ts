import { Component, OnInit } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { SweetToastService } from '../_core/service/sweet-toast.service';
import { AddBlogComponent } from './add-blog/add-blog.component';
import { AuthService } from '../../service/auth.service';
import { BlogsService } from '../_core/service/blogs.service';
import { ConfirmationDialogComponent } from '../../shared/components/confirmation-dialog/confirmation-dialog.component';

@Component({
  selector: 'app-blog',
  templateUrl: './blog.component.html',
  styleUrls: ['./blog.component.css']
})
export class BlogComponent implements OnInit {

  blogTable: any;
  blogTableObj: any;
  dataParam: any = {};
  blogModalRef: BsModalRef | undefined;
  accessToken: any;
  selectedblog: any;
  blogObject: any;

  constructor(
    private toastr: SweetToastService,
    private modalService: BsModalService,
    private blogsService: BlogsService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.accessToken = this.authService.getAccessToken();
    this.blogTableGrid();
  }

  blogTableGrid() {
    let that = this;
    ($.fn as any).dataTable.ext.errMode = 'none';
    this.blogTable = $('#blogTable');
    this.blogTableObj = this.blogTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: {
        url: this.blogsService.getDataTableUrl(),
        type: 'GET',
        data: function (sendData: any) {
        },
        beforeSend: function (xhr: any) {
          xhr.setRequestHeader('x-access-token', that.accessToken);
          xhr.setRequestHeader('Content-Type', "application/json");
        },
        // dataSrc: function (response: any) {
        //   response.draw = response.obj.draw;
        //   response.recordsTotal = response.obj.recordsTotal;
        //   response.recordsFiltered = response.obj.recordsFiltered;
        //   return response.obj.data;
        // },
        dataSrc: function (response: any) {
          if (response && response.obj) {
            response.draw = response.obj.draw;
            response.recordsTotal = response.obj.recordsTotal;
            response.recordsFiltered = response.obj.recordsFiltered;
            return response.obj.data;
          } else {
            return response.data || [];
          }
        },
        error: function (xhr: any, error: any, thrown: any) {
          // console.log('DataTable Error:', xhr.responseText);
        }
      },
      'order': [[4, 'asc']],
      columns: [
        {
          title: 'ID',
          data: 'id',
          visible: false
        },
        // Hidden columns: node-sequelize-datatable only SELECTs the columns
        // listed here, so photo / isYoutube must be requested for the Media column.
        {
          title: 'Photo',
          data: 'photo',
          visible: false,
          orderable: false,
          searchable: false
        },
        {
          title: 'Is Youtube',
          data: 'isYoutube',
          visible: false,
          orderable: false,
          searchable: false
        },
        {
          width: '60px',
          title: 'SL',
          data: 'id',
          className: "text-center",
          visible: true
        },
        {
          width: '150px',
          title: 'Media Type',
          data: 'mediaType',
          name: 'mediaType',
          render: function (data: any) {
            if (data === 'video') {
              return "Video"
            } else {
              return "Photo"
            }
          }
        },
        {
          with: '200px',
          "className": "text-center",
          title: 'Media',
          data: 'video',
          render: function (data: any, type: any, row: any) {
            if (row.mediaType == 'video') {
              const isYoutubeUrl = row.video && /youtu\.?be/.test(row.video);

              if (row.isYoutube == 1 || isYoutubeUrl) {
                const embedUrl = that.getYoutubeEmbedUrl(row.video);
                return '<iframe width="100%" height="90" src="' + embedUrl + '" frameborder="0" allowfullscreen style="width: 160px!important; height: 90px!important;"></iframe>';
              } else {
                return '<video class="video-frame" src="' + that.blogsService.playVideoById({ videoName: row.video }) + '" controls crossorigin="anonymous" style="width: 160px!important; height: 90px!important;"></video>';
              }
            } else if (row.photo) {
              return '<img src="' + row.photo + '" alt="" style="width: 160px!important; height: 90px!important; object-fit: cover;">';
            } else {
              return '<span class="text-muted small">No image</span>';
            }
          }
        },
        {
          title: 'Title',
          data: 'blogTitle',
          visible: true
        },
        {
          width: '400px',
          title: 'Short Description',
          data: 'shortDesc',
          render: function (data: any, type: any, row: any) {
            if (data) {
              return `${data?.slice(0, 100)}...`;
            } else {
              return "";
            }
          }
        },
        {
          width: '400px',
          title: 'Blog Description',
          data: 'description',
          render: function (data: any) {
            if (!data) return "";

            // backend sends HTML string; show a plain-text preview
            const tmp = document.createElement('div');
            tmp.innerHTML = data;
            const text = (tmp.textContent || tmp.innerText || '').trim();

            if (!text) return "";
            return `${text.slice(0, 100)}...`;
          }
        },
        {
          width: '80px',
          title: 'Order',
          data: 'order',
          className: "text-center",
          visible: true
        },
        {
          width: '100px',
          className: "text-center status",
          title: 'Status',
          data: 'isActive',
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
        $('td', row).bind('click', () => {
          that.selecDataRow(data);
        });
        return row;
      }
    });
  }

  getYoutubeEmbedUrl(url: string): string {
    const shortMatch = url.match(/youtu\.be\/([^?&]+)(?:\?t=(\d+))?/);
    const longMatch = url.match(/[?&]v=([^&]+)/);
    const timeMatch = url.match(/[?&]t=(\d+)/);
    const videoId = shortMatch?.[1] || longMatch?.[1];
    const start = shortMatch?.[2] || timeMatch?.[1];
    if (!videoId) return url;
    return `https://www.youtube.com/embed/${videoId}${start ? '?start=' + start : ''}`;
  }

  selecDataRow(getVal: any) {
    this.selectedblog = getVal;
    // console.log("selected blog", getVal);
    // console.log("selected blog", this.selectedblog);

    this.findBlogById();
  }

  findBlogById() {
    const reqObj = { id: this.selectedblog.id };
    this.blogsService.getById(reqObj).subscribe(
      res => {
        this.blogObject = res.data ? res.data : {};
      }
    )
  }

  selectLookType(token: any) {
    // console.log(token);

    if (token == 'A') {

    } else if (token == 'U') {

    } else if (token == 'S') {

    } else {

    }

  }




  addBlogModal(): void {
    const initialState = {
      selectedblog: null,
      token: 'A'
    };
    this.blogModalRef = this.modalService.show(AddBlogComponent, { class: 'modal-lg', initialState });
    this.blogModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.blogTableObj.draw();
        }
      }
    )
  }

  editBlogModal(): void {

    if (!this.selectedblog) {
      this.toastr.warning('Please select a Blog');
      return;
    }

    if (!this.blogObject || this.blogObject.id !== this.selectedblog.id) {
      this.toastr.warning('Blog details are still loading, please try again');
      return;
    }

    const initialState = {
      selectedblog: this.blogObject,
      token: 'E'
    };
    this.blogModalRef = this.modalService.show(AddBlogComponent, { class: 'modal-lg', initialState });
    this.blogModalRef.content.onClose.subscribe(
      (res: any) => {
        if (res) {
          this.blogTableObj.draw();
        }
      }
    )
  }


  deleteBlog() {

    const initialState = {
      title: 'Do you want to delete?'
    };

    if (!this.blogObject) {
      this.toastr.warning('Please select a Item');
      return;
    }

    if (this.blogObject) {

      this.blogModalRef = this.modalService.show(ConfirmationDialogComponent, { initialState, class: 'modal-md' });

      this.blogModalRef.content.onClose.subscribe((res: any) => {
        if (res) {
          this.blogsService.delete(this.blogObject.id).subscribe(
            {
              next: (res) => {

                if (res.info.success) {
                  this.toastr.success(res.info.message);
                  this.blogTableObj.draw();
                  this.blogObject = null;
                  this.selectedblog = null;
                } else {
                  this.toastr.error("response was not successful", res);
                }
              }, error: (error) => {
                this.toastr.error(res.message);
              }

            }
          );

        }
      })


    }
  }











}
