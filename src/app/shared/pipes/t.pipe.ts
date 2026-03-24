import { ChangeDetectorRef, Pipe, PipeTransform } from '@angular/core';
import { I18nService } from '../../core/services/i18n.service';

@Pipe({
  name: 't',
  standalone: true,
  pure: false,
})
export class TPipe implements PipeTransform {
  private currentLang = this.i18n.currentLanguage;

  constructor(
    private readonly i18n: I18nService,
    private readonly cdr: ChangeDetectorRef,
  ) {
    this.i18n.language$.subscribe((lang) => {
      this.currentLang = lang;
      this.cdr.markForCheck();
    });
  }

  transform(key: string, params?: Record<string, string | number>): string {
    void this.currentLang;
    return this.i18n.t(key, params);
  }
}
