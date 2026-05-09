import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.theo.ai',
  appName: 'Theo AI',
  webDir: 'www',
  server: {
    // Load the hosted Theo AI web app
    url: 'https://ais-pre-abthoz3vz2ikauo7gxadz7-694656011127.europe-west2.run.app/',
    cleartext: false,
    allowNavigation: [
      "ais-pre-abthoz3vz2ikauo7gxadz7-694656011127.europe-west2.run.app",
      "*.run.app",
      "*.google.com",
      "*.firebaseapp.com",
      "*"
    ],
  },
  android: {
    backgroundColor: '#121212',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
    overrideUserAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#121212',
      showSpinner: false,
      androidScaleType: 'CENTER_CROP',
      splashFullScreen: true,
      splashImmersive: true,
    },
  },
};

export default config;
