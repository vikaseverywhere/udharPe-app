import { Component, effect } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: true,
  imports: [IonicModule],
})
export class AppComponent {
  constructor(private readonly themeService: ThemeService) {
    effect(() => {
      const dark = this.themeService.isDark();
      document.body.classList.toggle('app-dark', dark);
    });
  }
}
