import { Component, Input, OnInit } from '@angular/core';
import { KeyPointsService } from '../../../../admin-panel/_core/service/key-points.service';

@Component({
  selector: 'app-our-technology-equipment',
  templateUrl: './our-technology-equipment.component.html',
  styleUrl: './our-technology-equipment.component.css'
})
export class OurTechnologyEquipmentComponent implements OnInit{

  @Input('data') data:any;
  lookupId:any;
  keyObjectGrid:any;

  constructor(
      private keyPointsService: KeyPointsService,
    ) { }


  ngOnInit(): void {
    this.lookupId = this.data?.id;
    this.getKeyGridById();
  }


  private getKeyGridById(): void {
    this.keyPointsService.getGridById({id:this.lookupId}).subscribe({
      next: (res: any) => {
        this.keyObjectGrid = res?.data?.rows ? res?.data?.rows : [];
      },
      error: () => {
        this.keyPointsService = this.keyPointsService ?? {};
      }
    });
  }

}