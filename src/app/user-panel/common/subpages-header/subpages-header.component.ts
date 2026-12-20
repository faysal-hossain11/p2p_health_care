import { Component, Input } from '@angular/core';
import { BreadcrumbLink } from '../breadcrumb/breadcrumb.component';

@Component({
	selector: 'app-subpages-header',
	templateUrl: './subpages-header.component.html',
	styleUrl: './subpages-header.component.css',
})
export class SubpagesHeaderComponent {
	@Input() breadcrumb: string = ''; // e.g., "Our Services"
	@Input() breadcrumbParents: BreadcrumbLink[] = []; // links between "Home" and the current page
	@Input() title: string = '';
	@Input() description: string = '';
	@Input() icon: string = '';
	@Input() bgImage: string = 'assets/images/headers/services-banner.webp'; // URL to the background image
	@Input() layout: 'default' | 'package-detail' = 'default';
}
