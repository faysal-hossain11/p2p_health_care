import { Component, Input } from '@angular/core';

@Component({
	selector: 'app-subpages-header',
	templateUrl: './subpages-header.component.html',
	styleUrl: './subpages-header.component.css',
})
export class SubpagesHeaderComponent {
	@Input() breadcrumb: string = ''; // e.g., "Our Services"
	@Input() title: string = '';
	@Input() description: string = '';
	@Input() icon: string = '';
	@Input() bgImage: string = 'assets/images/headers/services-banner.webp'; // URL to the background image
	@Input() layout: 'default' | 'package-detail' = 'default';
}
