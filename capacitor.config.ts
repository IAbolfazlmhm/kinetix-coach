import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.kinetixcoach.app',
  appName: 'Kinetix Coach',
  webDir: 'dist',
  backgroundColor: '#08090C',
  android: {
    backgroundColor: '#08090C',
    allowMixedContent: false,
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
