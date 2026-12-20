import { Component, Input, OnInit } from '@angular/core';


export interface TestItem {
  id: number;
  item_name: string;
  item_price: number;
}

export interface Department {
  id: number;
  order: number;
  img: string;
  package_name: string;
  isPopular: boolean;
  department_name: string;
  items: TestItem[];
}

export interface PackageData {
  departmentName: string;
  packageName: string;
  packagePrice: string | number;
  subtitle: string;
  isPopular: boolean;
  packageItems: string[];
  testCount?: string | number;
  bookLink: string;
  img?: string;
  gender?: string;
  description?: string;
  audienceLabel?: string;
  audienceIcon?: string;
  theme?: string;
}

@Component({
  selector: 'app-package-card',
  templateUrl: './package-card.component.html',
  styleUrl: './package-card.component.css'
})
export class PackageCardComponent implements OnInit{

  @Input() isMiniCard: boolean = false;

  // Option A: Pass the whole object
  @Input() data?: PackageData;

  // Option B: Pass properties individually (Overrides Option A)
  @Input() departmentName: string = '';
  @Input() packageName: string = '';
  @Input() isPopular: boolean = false;
  @Input() packagePrice: string | number = '';
  @Input() subtitle: string = '';
  @Input() packageItems: string[] = []; // List of tests/services
  @Input() bookLink: string = '';
  @Input() index: number = 0;
  @Input() testCount: number = 0;
  /** Optional label such as "#07"; defaults to the position in the list. */
  @Input() packageNumber: string = '';



  ngOnInit(){
    // console.log(this.data)
  }


  get displayPackageName() { 
    return this.packageName || this.data?.packageName || 'Health Package';
  }

  get displaySubtitle() { 
    return this.subtitle || this.data?.subtitle || ''; 
  }

  get displayDepartmentName() { 
    return this.departmentName || this.data?.departmentName || ''; 
  }
  
  get displayPrice() { 
    return this.packagePrice || this.data?.packagePrice || 0; 
  }

  get displayPopularity() { 
    return this.isPopular || this.data?.isPopular || false; 
  }
  
  get displayItems() {
    const itemsFromData: any = this.data?.packageItems || [];
    const itemsFromInput: any = this.packageItems || [];

    const raw: any = itemsFromInput && Array.isArray(itemsFromInput) && itemsFromInput.length > 0 ? itemsFromInput : itemsFromData;

    // DB can send HTML string (e.g. "<ul><li>...</li></ul>")
    if (typeof raw === 'string') {
      return [raw];
    }

    if (!raw || (Array.isArray(raw) && raw.length === 0)) return [];

    if (Array.isArray(raw)) {
      return raw
        .map((x: any) => {
          if (x == null) return '';
          if (typeof x === 'string') return x;
          return String(x.item_name ?? x.itemName ?? x.name ?? x).trim();
        })
        .filter(Boolean);
    }

    return [];
  }

  // If backend sends HTML string in packageItems, displayItems will be [html]
  get displayItemsHtml(): boolean {
    const items = this.displayItems;
    return !!(items?.length && typeof items[0] === 'string' && items[0]?.trim()?.startsWith('<ul'));
  }




  get displayBookLink(): string { 
    return this.bookLink || this.data?.bookLink || '/packages'; 
  }

  get displayTestCount(): string | number { 
    return this.testCount || this.data?.testCount || 0; 
  }

  get displayGender(): string {
    const gender = this.data?.gender?.trim();
    if (gender) {
      return gender;
    }

    const subtitle = this.displaySubtitle.trim();
    return /^(male|female)\b/i.test(subtitle) ? subtitle.split(':')[0] : '';
  }

  /** Theme class: pkg-theme-men / -women / -couples / -child / -everyone / -default. */
  get themeClass(): string {
    if (this.data?.theme) return this.data.theme;
    const gender = this.displayGender.toLowerCase();
    if (gender === 'female' || gender === 'f') return 'pkg-theme-women';
    if (gender.startsWith('couple')) return 'pkg-theme-couples';
    if (gender.startsWith('child')) return 'pkg-theme-child';
    if (gender === 'everyone') return 'pkg-theme-everyone';
    return 'pkg-theme-men';
  }

  get badgeIcon(): string {
    if (this.data?.audienceIcon) return this.data.audienceIcon;
    return this.themeClass === 'pkg-theme-women' ? 'bi-person-standing-dress' : 'bi-person-fill';
  }

  get displayGenderLabel(): string {
    if (this.data?.audienceLabel) return this.data.audienceLabel;
    const gender = this.displayGender.toLowerCase();
    if (gender === 'male' || gender === 'm') {
      return 'For Men';
    }
    if (gender === 'female' || gender === 'f') {
      return 'For Women';
    }
    return gender ? `For ${this.displayGender}` : '';
  }

  get displayDescription(): string {
    return this.data?.description || '';
  }

  get displayPackageNumber(): string {
    return this.packageNumber || `#${String(this.index + 1).padStart(2, '0')}`;
  }
  
  
}
