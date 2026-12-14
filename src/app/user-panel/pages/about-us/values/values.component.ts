import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { KeyPointsService } from '../../../../admin-panel/_core/service/key-points.service';

interface ValueKeyPoint {
  id: number;
  orderNo?: number;
  activeStatus: number | boolean;
  keyTitle?: string;
  shortDescription?: string;
  icon?: string;
  photo?: string;
}

@Component({
  selector: 'app-values',
  templateUrl: './values.component.html',
  styleUrl: './values.component.css'
})
export class ValuesComponent implements OnInit{

  @Input('data') data:any;
  @Output() keyPointsLoaded = new EventEmitter<ValueKeyPoint[]>();
  lookupId:any;
  keyObjectGrid: ValueKeyPoint[] = [];
  private readonly valueImages = [
    'assets/images/microscope-illustration.webp',
    'assets/images/headers/community-health-talk.jpg',
    'assets/images/doctors/doc-1.jpg',
    'assets/images/doctors/doc-2.jpg'
  ];

  constructor(
      private keyPointsService: KeyPointsService,
    ) { }


  ngOnInit(): void {
    this.lookupId = this.data.id;
    
		this.getKeyGridById();
	}

  getValueImage(item: ValueKeyPoint, index: number): string {
    return item.photo || this.valueImages[index % this.valueImages.length];
  }

  getValueNumber(index: number): string {
    return String(index + 1).padStart(2, '0');
  }


  private getKeyGridById(): void {
		this.keyPointsService.getGridById({id:this.lookupId}).subscribe({
			next: (res: any) => {
        this.keyObjectGrid = (res?.data?.rows ?? [])
          .filter((item: ValueKeyPoint) => item.activeStatus)
          .sort((a: ValueKeyPoint, b: ValueKeyPoint) => (a.orderNo ?? 0) - (b.orderNo ?? 0));
        this.keyPointsLoaded.emit(this.keyObjectGrid);
			},
			error: (error) => {
				this.keyObjectGrid = [];
				this.keyPointsLoaded.emit(this.keyObjectGrid);
				console.error('Failed to load Our Values key points', error);
			}
		});
	}

}