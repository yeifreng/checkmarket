import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.checkmarket.app',
  appName: 'Checkmarket',
  webDir: 'www',
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000, // 2 segundos de duración
      launchAutoHide: true,     // Se oculta automáticamente
      backgroundColor: "#ffffff",
      androidSplashResourceName: "splash",
      androidScaleType: "CENTER_CROP",
      showSpinner: false
    }
  }
};

export default config;
