import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';

interface BannerConfig {
  adId: string;
  position?: 'TOP_CENTER' | 'BOTTOM_CENTER';
}

@Injectable({
  providedIn: 'root',
})
export class AdmobService {
  private initialized = false;

  async initialize(): Promise<void> {
    if (!Capacitor.isNativePlatform() || this.initialized) {
      return;
    }

    try {
      const { AdMob } = await import('@capacitor-community/admob');
      await AdMob.initialize();
      this.initialized = true;
    } catch {
      this.initialized = false;
    }
  }

  async showBanner(config: BannerConfig): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    await this.initialize();

    try {
      const { AdMob, BannerAdPosition, BannerAdSize } = await import('@capacitor-community/admob');
      await AdMob.showBanner({
        adId: config.adId,
        adSize: BannerAdSize.BANNER,
        position:
          config.position === 'TOP_CENTER' ? BannerAdPosition.TOP_CENTER : BannerAdPosition.BOTTOM_CENTER,
        isTesting: true,
      });
    } catch {
      // Placeholder integration: keep app stable even if ads are not configured.
    }
  }

  async showInterstitial(adId: string): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    await this.initialize();

    try {
      const { AdMob } = await import('@capacitor-community/admob');
      await AdMob.prepareInterstitial({ adId, isTesting: true });
      await AdMob.showInterstitial();
    } catch {
      // Placeholder integration: keep app stable even if ads are not configured.
    }
  }
}
