import { Component, Input, OnInit } from '@angular/core';
import { CompanyInfoService } from '../../services/companyInfo.service';

@Component({
	selector: 'app-blog-section',
	templateUrl: './blog-section.component.html',
	styleUrl: './blog-section.component.css'
})
export class BlogSectionComponent {
	@Input() blogs: any[] = [];
}
