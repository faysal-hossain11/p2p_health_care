import { Component, OnInit } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddFeatureComponent } from './add-feature/add-feature.component';
import { FeaturesService } from '../../_core/service/features.service';
import { SweetToastService } from '../../_core/service/sweet-toast.service';

@Component({
  selector: 'app-features',
  templateUrl: './features.component.html',
  styleUrls: ['./features.component.css']
})
export class FeaturesComponent implements OnInit {
  featuresTable:any;
  featuresTableObj:any;
  accessToken: any;
  featuresModalRef:BsModalRef | undefined;


  constructor(
    private toastr: SweetToastService,
    private modalService: BsModalService,
    private featuresService: FeaturesService
  ) { }

  ngOnInit(): void {
    this.featuresTableGrid();
  }


  featuresTableGrid(){
    let that = this;
    this.featuresTable = $('#featuresTable');
    // $.fn.dataTable.ext.errMode = 'none';
    ($.fn as any).dataTable.ext.errMode = 'none';
    this.featuresTableObj = this.featuresTable.DataTable({
      pagingType: 'full_numbers',
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: {
        url: this.featuresService.getDataTableUrl(),
        type: 'GET',
        data: function (sendData:any) {
          
          
        },
        beforeSend: function (xhr: any) {
          xhr.setRequestHeader('x-access-token', that.accessToken);
          xhr.setRequestHeader('Content-Type',"application/json");
        },
        dataSrc: function (response: any) {
          response.draw = response.obj.draw;
          response.recordsTotal = response.obj.recordsTotal;
          response.recordsFiltered = response.obj.recordsFiltered;
          // console.log('ftable',response.obj.data);
          return response.obj.data;
        },
        error: function (request:any) {
          // console.log('request.responseText', request.responseText);

        }
        
      },
      'order': [[2, 'asc']],
      columns: [
        {
          title: 'ID',
          data: 'id',
          visible: false
        },
        {
          title: 'Code',
          data: 'featureCode',
          name: 'featureCode',
          visible: true
        },
        {
          title:'Feature Name',
          data: 'featureName',
          name: 'featureName',
          visible:true
        },
        {
          title:'Feature Type',
          data: 'featureType',
          name: 'featureType',
          visible:true
        },
        {
          title:'Module',
          data: 'featureModule',
          name: 'featureModule',
          visible:true
        },
        {
          title:'Link',
          data: 'featureLink',
          name: 'featureLink',
          visible:true
        }
      ],
      responsive: true,
      select: true,
      autoWidth: true,
      rowCallback: (row: Node, data: any[] | Object) => {
        // $('td', row).bind('click', () => {
        //   that.selecDataRow(data);
        // });
        return row;
      }
      
    });


  }

  addFeaturesModal():void {
    const initialState ={
      title: "Add Feature",
      selectedFeature: null
      
    };
    this.featuresModalRef = this.modalService.show(AddFeatureComponent, {class: 'modal-lg', initialState});
    this.featuresModalRef.content.onClose.subscribe(
      (res:any) => {
        if (res) {
          
        }
      }
    )
  }


  editFeaturesModal(){}
  deleteFeaturesModal(){}

}
