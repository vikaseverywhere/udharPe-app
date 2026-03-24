import { Injectable, computed, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

const THEME_KEY = 'udhar.theme.v1';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  readonly mode = signal<ThemeMode>(this.loadMode());
  readonly isDark = computed(() => this.mode() === 'dark');

  toggleTheme(): void {
    const next: ThemeMode = this.mode() === 'light' ? 'dark' : 'light';
    this.setTheme(next);
  }

  setTheme(mode: ThemeMode): void {
    this.mode.set(mode);
    localStorage.setItem(THEME_KEY, mode);
  }

  private loadMode(): ThemeMode {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }

    return 'light';
  }
}
