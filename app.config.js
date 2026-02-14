import {readFileSync} from 'fs';
import {resolve} from 'path';

// Read .env file
let envVars = {};
try {
  const envFile = readFileSync(resolve(__dirname, '.env'), 'utf8');
  envFile.split('\n').forEach(line => {
    const trimmedLine = line.trim();
    if (trimmedLine && !trimmedLine.startsWith('#')) {
      const [key, ...valueParts] = trimmedLine.split('=');
      if (key && valueParts.length > 0) {
        const value = valueParts.join('=').trim();
        envVars[key.trim()] = value;
        // Log what we're reading (first 10 chars only for security)
        if (key.trim() === 'GEMINI_API_KEY') {
          console.log(`[app.config.js] Loaded GEMINI_API_KEY: ${value.substring(0, 10)}... (length: ${value.length})`);
        }
      }
    }
  });
  console.log(`[app.config.js] Loaded ${Object.keys(envVars).length} environment variables from .env`);
} catch (error) {
  console.error('[app.config.js] Could not read .env file:', error.message);
  console.error('[app.config.js] Error details:', error);
}

export default {
  expo: {
    name: 'GateKeeper AI',
    slug: 'gatekeeper-app',
    version: '1.2.0',
    sdkVersion: '54.0.0',
    orientation: 'portrait',
    // icon: './assets/icon.png', // Uncomment when icon.png is added
    userInterfaceStyle: 'light',
    splash: {
      resizeMode: 'contain',
      backgroundColor: '#1a73e8',
    },
    assetBundlePatterns: ['**/*'],
    extra: {
      ...envVars,
      // Log what we're exposing
      _debug: `Loaded ${Object.keys(envVars).length} env vars`,
    },
    ios: {
      supportsTablet: false,
      bundleIdentifier: 'com.gatekeeper.app',
      infoPlist: {
        NSCameraUsageDescription:
          'We need access to your camera to scan vehicle license plates',
        NSPhotoLibraryUsageDescription:
          'We need access to your photo library to select vehicle images',
      },
    },
    android: {
      adaptiveIcon: {
        backgroundColor: '#1a73e8',
      },
      package: 'com.gatekeeper.app',
      permissions: ['CAMERA', 'READ_EXTERNAL_STORAGE', 'WRITE_EXTERNAL_STORAGE'],
    },
    web: {},
    plugins: [
      [
        'expo-camera',
        {
          cameraPermission: 'Allow GateKeeper AI to access your camera to scan vehicle license plates.',
        },
      ],
      [
        'expo-image-picker',
        {
          photosPermission: 'Allow GateKeeper AI to access your photos to select vehicle images.',
        },
      ],
    ],
  },
};
