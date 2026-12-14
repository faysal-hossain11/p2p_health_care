import { Component, Input, OnInit } from '@angular/core';
import { KeyPointsService } from '../../../../admin-panel/_core/service/key-points.service';

@Component({
  selector: 'app-why-choose-us-section',
  templateUrl: './why-choose-us-section.component.html',
  styleUrl: './why-choose-us-section.component.css'
})
export class WhyChooseUsSectionComponent implements OnInit{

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