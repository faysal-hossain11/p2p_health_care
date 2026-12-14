import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export type AppLang = 'en' | 'bn';

@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  private readonly storageKey = 'appLang';

  constructor(private translate: TranslateService, @Inject(DOCUMENT) private document: Document) {
    this.init();
  }

  private init(): void {
    const saved = (typeof localStorage !== 'undefined') ? localStorage.getItem(this.storageKey) : null;
    const lang = (saved === 'bn' || saved === 'en') ? (saved as AppLang) : 'en';

    this.translate.addLangs(['en', 'bn']);
    this.translate.setDefaultLang('en');
    this.translate.use(lang);
  }

  getCurrentLang(): AppLang {
    const cur = this.translate.currentLang;
    return cur === 'bn' ? 'bn' : 'en';
  }

  toggle(): AppLang {
    const next: AppLang = this.getCurrentLang() === 'en' ? 'bn' : 'en';
    this.setLang(next);
    return next;
  }

  setLang(lang: AppLang): void {
    this.translate.use(lang);
    
    if (typeof localStorage !== 'undefined') {

      this.document.documentElement.lang = lang;
      localStorage.setItem(this.storageKey, lang);
    }
  }
}

