import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sacha310811.athletix',
  appName: 'ATHLETIX',
  webDir: 'www',
  bundledWebRuntime: false,
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_athletix',
      iconColor: '#ff3038'
    }
  }
};

export default config;
