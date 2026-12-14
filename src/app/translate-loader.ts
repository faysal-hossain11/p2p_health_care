import { HttpClient } from '@angular/common/http';
import { TranslateLoader, TranslationObject } from '@ngx-translate/core';

// Minimal loader: directly loads JSON files from /assets/json/i18n/{lang}.json
export class SimpleJsonLoader implements TranslateLoader {
  constructor(private http: HttpClient) {}

  getTranslation(lang: string) {
    return this.http.get<TranslationObject>(`./assets/json/i18n/${lang}.json`);
  }
}

export function HttpLoaderFactory(http: HttpClient): TranslateLoader {
  return new SimpleJsonLoader(http);
}






