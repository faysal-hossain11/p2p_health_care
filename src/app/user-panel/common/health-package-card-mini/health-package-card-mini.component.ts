import { Component, Input } from '@angular/core';
import { HealthPackageItem } from '../../services/health-package.service';

@Component({
  selector: 'app-health-package-card-mini',
  templateUrl: './health-package-card-mini.component.html',
  styleUrl: './health-package-card-mini.component.css'
})
export class HealthPackageCardMiniComponent {
  @Input() data: HealthPackageItem | null = null;
  @Input() index = 0;

  get displayCode(): string {
    const serial = this.data?.serialNo || this.index + 1;
    return `PACKAGE ${String(serial).padStart(2, '0')}`;
  }

  // the API has no age range, so the line under the title shows the subtitle
  // when one exists, otherwise the package's section (e.g. "Executive Health Checkups").
  get displayEligibility(): string {
    return this.data?.subtitle || this.data?.departmentName || '';
  }
}
