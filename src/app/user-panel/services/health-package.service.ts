import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, shareReplay, switchMap } from 'rxjs/operators';
import { NavigationService } from './navigation.service';

/** urls.json entries used by the package pages. */
const URL_IDS = {
  packageSetup: 15,
  district: 38,
  thana: 39,
};

export type PackageAudience = 'men' | 'women' | 'couples' | 'child' | 'everyone';

export interface PackageCategory {
  key: string;
  title: string;
  icon: string;
  why: string;
  risk: string;
}

export interface HealthPackageItem {
  packageNo: number;
  serialNo: number;
  packageNumber: string;      // "#01"
  packageName: string;
  packagePrice: number;       // selling price
  regularPrice: number;       // price before discount; 0 when the API has none
  testCount: number;
  packageItems: string[];
  audience: PackageAudience | null;
  audienceLabel: string;      // "For Men"
  gender: string;             // value the package card understands: Male / Female / Child ...
  audienceIcon: string;       // bootstrap icon class
  theme: string;              // CSS theme class: pkg-theme-men / -women / -couples / -child / -everyone / -default
  description: string;
  risk: string;
  category: PackageCategory;
  img: string;
  heroImg: string;
  bookLink: string;
  departmentName: string;
  subtitle: string;
  isPopular: boolean;
}

export interface LocationOption {
  id: number;
  name: string;
}

/**
 * Images per audience. Replace the women entries with a dedicated
 * high-resolution photo when one is available.
 */
const AUDIENCE_IMAGES: Record<'default' | 'women', { card: string; hero: string }> = {
  default: { card: 'assets/images/package_details.jpg', hero: 'assets/images/package_details.jpg' },
  women: { card: 'assets/images/doctors/doc-2.jpg', hero: 'assets/images/package_details.jpg' },
};

/** Sections, in the order they are shown on the packages page. */
export const PACKAGE_CATEGORIES: PackageCategory[] = [
  {
    key: 'executive', title: 'Executive Health Checkups', icon: 'bi-person-badge',
    why: 'A complete yearly checkup screens the heart, liver, kidneys, blood sugar and more in one visit.',
    risk: 'Without routine screening, silent problems like diabetes or high cholesterol may be found late.',
  },
  {
    key: 'pregnancy', title: 'Pregnancy & Maternity', icon: 'bi-heart',
    why: 'Planned care for mother and baby, with the tests and services needed at each stage.',
    risk: 'Skipping planned maternity care can let complications for mother or baby go unnoticed.',
  },
  {
    key: 'cardiac', title: 'Cardiac Checkups', icon: 'bi-heart-pulse',
    why: 'Checks heart rhythm, structure and risk factors such as cholesterol and blood pressure.',
    risk: 'Heart disease often has no early symptoms; skipping screening may delay life-saving treatment.',
  },
  {
    key: 'thyroid', title: 'Thyroid Checkups', icon: 'bi-lightning-charge',
    why: 'Thyroid problems affect weight, energy and mood; a simple screen finds them early.',
    risk: 'Untreated thyroid imbalance can affect the heart, bones and fertility over time.',
  },
  {
    key: 'diabetes', title: 'Diabetes & Metabolic Checkups', icon: 'bi-speedometer2',
    why: 'Tracks blood sugar, HbA1c and related organs to catch or control diabetes early.',
    risk: 'Unchecked blood sugar can quietly damage the kidneys, eyes, nerves and heart.',
  },
  {
    key: 'liver', title: 'Liver & Gastro Checkups', icon: 'bi-funnel',
    why: 'Screens liver function and the digestive system for fatty liver, hepatitis and more.',
    risk: 'Liver disease is often silent until advanced; early tests make treatment easier.',
  },
  {
    key: 'renal', title: 'Renal & Kidney Checkups', icon: 'bi-droplet-half',
    why: 'Measures how well the kidneys filter the blood and checks for early kidney damage.',
    risk: 'Kidney function can drop for years without symptoms if it is not tested.',
  },
  {
    key: 'cancer', title: 'Cancer Screening', icon: 'bi-shield-plus',
    why: 'Targeted screening looks for early signs of common cancers when they are most treatable.',
    risk: 'Cancers found late are harder to treat; regular screening improves outcomes.',
  },
  {
    key: 'family', title: 'Family & Child', icon: 'bi-people',
    why: 'Checkups for couples, children and families to start healthy and stay healthy together.',
    risk: 'Missing family checkups can let inherited or common childhood problems go unnoticed.',
  },
  {
    key: 'lifestyle', title: 'Seasonal & Lifestyle', icon: 'bi-sun',
    why: 'Focused checkups for fasting, smoking, weight and seasonal illnesses.',
    risk: 'Lifestyle-related problems build up gradually and are easy to miss without testing.',
  },
  {
    key: 'job', title: 'Job & Travel', icon: 'bi-briefcase',
    why: 'Medical checkups required for employment, overseas work, Hajj, Umrah and travel.',
    risk: 'Missing a required medical check can delay a job, visa or travel plan.',
  },
  {
    key: 'eye', title: 'Eye Care', icon: 'bi-eye',
    why: 'Eye procedures and checkups to protect and restore your vision.',
    risk: 'Delaying eye care can lead to vision loss that is hard to reverse.',
  },
  {
    key: 'hospital', title: 'Daycare & Hospital Packages', icon: 'bi-hospital',
    why: 'Fixed-price packages for procedures, daycare and hospital stays.',
    risk: 'Postponing a recommended procedure can let the condition get worse.',
  },
  {
    key: 'other', title: 'Other Packages', icon: 'bi-box-seam',
    why: 'A selected set of tests and services at a combined package price.',
    risk: 'Without routine checkups, some health concerns may go unnoticed. Ask your doctor which tests are right for you.',
  },
];

/** Keyword rules, checked in this order; the first match decides the section. */
const CATEGORY_RULES: Array<[string, RegExp]> = [
  ['job', /employ|pre[\s-]?medical|gamka|gamca|travel|hajj|omra|umrah|trust bank|siemens/i],
  ['executive', /executive|standard health|basic health|general health|health check[\s-]?up check|medical check[\s-]?up$/i],
  ['cancer', /cancer|onco|head neck|3d crt/i],
  ['cardiac', /cardiac|heart|angiogram|\bcag\b|cabg|ptca|coronary/i],
  ['thyroid', /thyroid/i],
  ['diabetes', /diabet|obesity/i],
  ['liver', /\bliver\b|gastro|gallbladder|chole|chloe/i],
  ['renal', /renal|kidney|fistula/i],
  ['pregnancy', /pregnan|lucs|delivery|\bobg\b|maternity|antenatal/i],
  ['family', /marital|child|family|couple|adult/i],
  ['lifestyle', /ramadan|smoker|dengue/i],
  ['eye', /\beye\b|phaco|lens/i],
  ['hospital', /\bipd\b|daycare|\bot\b|hospital|\bopd\b|dsa/i],
];

const AUDIENCE_LABELS: Record<PackageAudience, { label: string; gender: string; icon: string }> = {
  men: { label: 'For Men', gender: 'Male', icon: 'bi-person-fill' },
  women: { label: 'For Women', gender: 'Female', icon: 'bi-person-standing-dress' },
  couples: { label: 'For Couples', gender: 'Couples', icon: 'bi-people' },
  child: { label: 'For Children', gender: 'Child', icon: 'bi-emoji-smile' },
  everyone: { label: 'For Everyone', gender: 'Everyone', icon: 'bi-heart-pulse' },
};

@Injectable({ providedIn: 'root' })
export class HealthPackageService {
  private packages$?: Observable<HealthPackageItem[]>;
  private districts$?: Observable<LocationOption[]>;
  private thanaCache = new Map<number, Observable<LocationOption[]>>();

  constructor(private http: HttpClient, private navigation: NavigationService) {}

  /** All packages from the Package Setup API (cached for the session). */
  getPackages(): Observable<HealthPackageItem[]> {
    if (!this.packages$) {
      this.packages$ = this.resolveUrl(URL_IDS.packageSetup).pipe(
        switchMap((url) => this.http.get<any>(url)),
        map((res) => (Array.isArray(res?.items) ? res.items : []).map((row: any, i: number) => this.toPackage(row, i))),
        shareReplay({ bufferSize: 1, refCount: false })
      );
      // Let a failed request be retried on the next visit.
      this.packages$.subscribe({ error: () => (this.packages$ = undefined) });
    }
    return this.packages$;
  }

  getPackageByNo(packageNo: number): Observable<HealthPackageItem | null> {
    return this.getPackages().pipe(map((list) => list.find((p) => p.packageNo === packageNo) ?? null));
  }

  getDistricts(): Observable<LocationOption[]> {
    if (!this.districts$) {
      this.districts$ = this.resolveUrl(URL_IDS.district).pipe(
        switchMap((url) => this.http.get<any>(url)),
        map((res) => this.toOptions(res)),
        shareReplay({ bufferSize: 1, refCount: false })
      );
      this.districts$.subscribe({ error: () => (this.districts$ = undefined) });
    }
    return this.districts$;
  }

  getThanas(districtNo: number): Observable<LocationOption[]> {
    let thanas$ = this.thanaCache.get(districtNo);
    if (!thanas$) {
      thanas$ = this.resolveUrl(URL_IDS.thana).pipe(
        switchMap((url) => this.http.get<any>(`${url}${encodeURIComponent(districtNo)}`)),
        map((res) => this.toOptions(res)),
        shareReplay({ bufferSize: 1, refCount: false })
      );
      this.thanaCache.set(districtNo, thanas$);
      thanas$.subscribe({ error: () => this.thanaCache.delete(districtNo) });
    }
    return thanas$;
  }

  private resolveUrl(id: number): Observable<string> {
    return this.navigation.getUrlFromJson().pipe(
      switchMap((json: any) => {
        const entry = (json?.urls ?? []).find((u: any) => u?.id === id);
        const url = entry?.href || (entry?.baseurl && entry?.apiStarturl ? `${entry.baseurl}${entry.apiStarturl}` : '');
        return url ? [url] : throwError(() => new Error(`API url with id ${id} is missing from urls.json`));
      })
    );
  }

  private toOptions(res: any): LocationOption[] {
    return (Array.isArray(res?.items) ? res.items : [])
      .filter((x: any) => x?.id != null && x?.name)
      .map((x: any) => ({ id: Number(x.id), name: String(x.name).trim() }));
  }

  private toPackage(row: any, index: number): HealthPackageItem {
    const name = String(row?.packageName ?? '').trim() || 'Health Package';
    const serialNo = Number(row?.serialNo) || index + 1;
    // The API can repeat the same test; keep each one once (case-insensitive).
    const tests: string[] = [];
    const seen = new Set<string>();
    for (const t of Array.isArray(row?.tests) ? row.tests : []) {
      const testName = String(t?.name ?? '').trim();
      if (testName && !seen.has(testName.toLowerCase())) {
        seen.add(testName.toLowerCase());
        tests.push(testName);
      }
    }
    const audience = this.toAudience(row?.appliedFor, row?.appliedForName) ?? this.audienceFromName(name);
    const category = this.toCategory(name);
    const images = audience === 'women' ? AUDIENCE_IMAGES.women : AUDIENCE_IMAGES.default;
    const packageNo = Number(row?.packageNo);

    return {
      packageNo,
      serialNo,
      packageNumber: `#${String(serialNo).padStart(2, '0')}`,
      packageName: name,
      packagePrice: Math.max(0, Number(row?.packagePrice) || 0),
      regularPrice: Math.max(0, Number(row?.regularPrice) || 0),
      testCount: tests.length || Number(row?.totalTest) || 0,
      packageItems: tests,
      audience,
      audienceLabel: audience ? AUDIENCE_LABELS[audience].label : '',
      gender: audience ? AUDIENCE_LABELS[audience].gender : '',
      audienceIcon: audience ? AUDIENCE_LABELS[audience].icon : '',
      theme: `pkg-theme-${audience ?? 'default'}`,
      description: this.cleanNote(row?.note) || category.why,
      risk: category.risk,
      category,
      img: images.card,
      heroImg: images.hero,
      bookLink: `/packages/${packageNo}`,
      departmentName: category.title,
      subtitle: '',
      isPopular: false,
    };
  }

  private toAudience(code: any, name: any): PackageAudience | null {
    const label = String(name ?? '').toLowerCase();
    if (label.includes('couple')) return 'couples';
    if (label.includes('women') || label.includes('female')) return 'women';
    if (label.includes('men') || label.includes('male')) return 'men';
    if (label.includes('child')) return 'child';
    if (label.includes('everyone') || label.includes('all')) return 'everyone';

    switch (String(code ?? '').toUpperCase()) {
      case 'M': return 'men';
      case 'F': return 'women';
      case 'C': return 'child';
      case 'A': return 'everyone';
      default: return null;
    }
  }

  /** Most packages have no appliedFor; their name often says it ("...-Female", "(Male)"). */
  private audienceFromName(name: string): PackageAudience | null {
    // an explicit gender wins ("Pre-Marital ... (Female)" is for women).
    if (/\b(female|women|woman|ladies|lady)\b/i.test(name)) return 'women';
    if (/\b(male|men|man|gents)\b/i.test(name)) return 'men';
    if (/couple|marital/i.test(name)) return 'couples';
    if (/\b(child|children|kids?|baby)\b/i.test(name)) return 'child';
    return null;
  }

  private toCategory(name: string): PackageCategory {
    const key = CATEGORY_RULES.find(([, rule]) => rule.test(name))?.[0] ?? 'other';
    return PACKAGE_CATEGORIES.find((c) => c.key === key) ?? PACKAGE_CATEGORIES[PACKAGE_CATEGORIES.length - 1];
  }

  /** The note field sometimes holds system strings (query strings, tokens); only keep real sentences. */
  private cleanNote(note: any): string {
    const text = String(note ?? '').trim();
    if (!text || !/\s/.test(text) || /[=&]|session|https?:/i.test(text)) return '';
    return text;
  }
}
