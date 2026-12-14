import { Component, Input } from '@angular/core';

export interface HealthPackageMiniData {
  packageName?: string;
  package_name?: string;
  img?: string;
  image?: string;
  photo?: string;
  packageCode?: string;
  package_code?: string;
  code?: string;
  departmentName?: string;
  department_name?: string;
  testCount?: number | string;
  test_count?: number | string;
  packageItems?: unknown[];
  package_items?: unknown[];
  items?: unknown[];
  gender?: string;
  age?: string | number;
  ageRange?: string;
  age_range?: string;
  subtitle?: string;
}

@Component({
  selector: 'app-health-package-card-mini',
  templateUrl: './health-package-card-mini.component.html',
  styleUrl: './health-package-card-mini.component.css'
})
export class HealthPackageCardMiniComponent {
  @Input() data: HealthPackageMiniData | null = null;
  @Input() index = 0;

  get displayName(): string {
    return this.data?.packageName || this.data?.package_name || 'Health Package';
  }

  get displayImage(): string {
    return this.data?.img || this.data?.image || this.data?.photo || '';
  }

  get displayCode(): string {
    return this.data?.packageCode
      || this.data?.package_code
      || this.data?.code
      || this.data?.departmentName
      || this.data?.department_name
      || `PACKAGE ${String(this.index + 1).padStart(2, '0')}`;
  }

  get displayTestCount(): number | string {
    const explicitCount = this.data?.testCount ?? this.data?.test_count;
    if (explicitCount !== undefined && explicitCount !== null) {
      return explicitCount;
    }

    return (this.data?.packageItems
      || this.data?.package_items
      || this.data?.items
      || []).length;
  }

  get displayGender(): string {
    return this.data?.gender?.trim() || '';
  }

  get displayGenderLabel(): string {
    const gender = this.displayGender.toLowerCase();
    if (gender === 'male' || gender === 'm') {
      return 'For Men';
    }
    if (gender === 'female' || gender === 'f') {
      return 'For Women';
    }
    return `For ${this.displayGender}`;
  }

  get displayEligibility(): string {
    const age = this.data?.ageRange
      || this.data?.age_range
      || this.data?.age;

    if (this.displayGender && age !== undefined && age !== null && `${age}`.trim()) {
      const gender = this.displayGender.toLowerCase();
      const genderLabel = gender === 'male' || gender === 'm'
        ? 'Male'
        : gender === 'female' || gender === 'f'
          ? 'Female'
          : this.displayGender;
      return `${genderLabel}: ${age}`;
    }

    return this.data?.subtitle || (age !== undefined && age !== null ? `${age}` : '');
  }
}
