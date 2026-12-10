import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sacha310811.athletix',
  appName: 'ATHLETIX',
  webDir: 'www',
  plugins: {
    LocalNotifications: {
      iconColor: '#ff3038'
    }
  }
};

export default config;
