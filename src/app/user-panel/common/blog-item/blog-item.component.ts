import { Component, Input, OnInit } from '@angular/core';
import { environment } from '../../../../environments/environment';

@Component({
	selector: 'app-blog-item',
	templateUrl: './blog-item.component.html',
	styleUrls: ['./blog-item.component.css'],
})
export class BlogItemComponent implements OnInit {
	@Input() blog: any;

	constructor() { }

	ngOnInit(): void { }
}
