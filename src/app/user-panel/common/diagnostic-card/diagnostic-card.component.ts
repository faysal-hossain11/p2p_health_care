import { Component, Input } from '@angular/core';

export interface DiagnosticCardData {
  title?: string;
  name?: string;
  description?: string;
  shortDescription?: string;
  icon?: string;
  image?: string;
  items?: string[];
  services?: string[];
  link?: string;
  slug?: string;
}

@Component({
  selector: 'app-diagnostic-card',
  templateUrl: './diagnostic-card.component.html',
  styleUrl: './diagnostic-card.component.css'
})
export class DiagnosticCardComponent {
  private static nextPanelId = 0;

  @Input() data: DiagnosticCardData = {};
  @Input() expanded = false;

  readonly panelId = `diagnostic-services-${DiagnosticCardComponent.nextPanelId++}`;

  get isExpanded(): boolean {
    return this.expanded;
  }

  get displayTitle(): string {
    return this.data.title || this.data.name || 'Diagnostic Department';
  }

  get displayDescription(): string {
    return this.data.description || this.data.shortDescription || '';
  }

  get displayIcon(): string {
    return this.data.icon || 'bi-heart-pulse';
  }

  get displayItems(): string[] {
    const items = this.data.items || this.data.services || [];
    return items.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
  }

  get displayLink(): string {
    return this.data.link || this.data.slug || '/departments';
  }

  get cardBackground(): string {
    const image = this.data.image || 'assets/images/departments/department-image.jpg';
    return `url("${image}")`;
  }

  toggleExpanded(): void {
    this.expanded = !this.expanded;
  }

}
