import { Component, Input } from '@angular/core';

/**
 * Maps a home-page service (by slug / name keyword) to its own page.
 * Add new entries here when a new home-page service gets a dedicated page.
 */
const SERVICE_ROUTES: { keywords: string[]; route: string }[] = [
  { keywords: ['diagnostic'], route: '/services' },
  { keywords: ['package'], route: '/packages' },
  { keywords: ['night-lab', 'night lab', 'nightlab'], route: '/night-lab' },
];

@Component({
  selector: 'app-services-card',
  templateUrl: './services-card.component.html',
  styleUrl: './services-card.component.css'
})
export class ServicesCardComponent {
  @Input() service: any;
  @Input() index: any;

  get detailsLink(): string {
    const slug = (this.service?.slug || '').toString().toLowerCase().trim();
    const name = (this.service?.serviceName || '').toString().toLowerCase().trim();

    const match = SERVICE_ROUTES.find(r =>
      r.keywords.some(k => slug.includes(k) || name.includes(k))
    );
    if (match) {
      return match.route;
    }

    // Fallback: generic service details page, or the services list
    return slug ? `/services/${slug}` : '/services';
  }
}
