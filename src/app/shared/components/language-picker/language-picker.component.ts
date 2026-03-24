import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { I18nService, LanguageCode } from '../../../core/services/i18n.service';

@Component({
  selector: 'app-language-picker',
  templateUrl: './language-picker.component.html',
  styleUrls: ['./language-picker.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule],
})
export class LanguagePickerComponent {
  constructor(public readonly i18n: I18nService) {}

  onLanguageChange(language: LanguageCode): void {
    this.i18n.setLanguage(language);
  }
}
