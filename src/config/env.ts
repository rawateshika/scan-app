// Environment configuration
let Constants: any;
try {
  Constants = require('expo-constants');
  console.log('[env.ts] expo-constants loaded successfully');
  console.log('[env.ts] Constants.expoConfig exists:', !!Constants?.expoConfig);
  console.log('[env.ts] Constants.expoConfig.extra exists:', !!Constants?.expoConfig?.extra);
  if (Constants?.expoConfig?.extra) {
    console.log('[env.ts] Available extra keys:', Object.keys(Constants.expoConfig.extra));
    // Log the actual GEMINI_API_KEY value if it exists (first 10 chars only)
    if (Constants.expoConfig.extra.GEMINI_API_KEY) {
      const key = Constants.expoConfig.extra.GEMINI_API_KEY;
      console.log(`[env.ts] Found GEMINI_API_KEY in extra: ${key.substring(0, 10)}... (length: ${key.length})`);
    }
  }
} catch (e) {
  console.warn('[env.ts] expo-constants not available:', e.message);
  console.warn('[env.ts] Falling back to process.env');
}

// Direct API key from .env file (temporary fallback until expo-constants works properly)
// This is the key from your .env file: AIzaSyBHuc0qDA_ePqQGUrQmJHHGxIgFZ-yqUIE
const DIRECT_ENV_KEY = 'AIzaSyBHuc0qDA_ePqQGUrQmJHHGxIgFZ-yqUIE';

// Read from Expo constants (injected from app.config.js) or fallback to process.env
const getEnvVar = (key: string, defaultValue: string): string => {
  // Try Expo constants first (from app.config.js extra field)
  if (Constants?.expoConfig?.extra?.[key]) {
    const value = Constants.expoConfig.extra[key];
    if (value && value !== defaultValue && value.length > 10) {
      console.log(`[env.ts] ✓ Loaded ${key} from Expo constants: ${value.substring(0, 10)}... (length: ${value.length})`);
      return value;
    }
  }
  // Fallback to process.env
  if (process.env[key] && process.env[key] !== defaultValue && process.env[key].length > 10) {
    const value = process.env[key];
    console.log(`[env.ts] ✓ Loaded ${key} from process.env: ${value?.substring(0, 10)}... (length: ${value?.length})`);
    return value;
  }
  
  // Temporary fallback: Use direct key from .env for GEMINI_API_KEY
  if (key === 'GEMINI_API_KEY' && DIRECT_ENV_KEY && DIRECT_ENV_KEY !== defaultValue) {
    console.log(`[env.ts] ⚠ Using direct .env key fallback for ${key}: ${DIRECT_ENV_KEY.substring(0, 10)}... (length: ${DIRECT_ENV_KEY.length})`);
    return DIRECT_ENV_KEY;
  }
  
  console.warn(`[env.ts] ✗ Warning: ${key} not found, using default value: ${defaultValue.substring(0, 10)}...`);
  return defaultValue;
};

export const ENV = {
  // Read from Expo constants (loaded from app.config.js which reads .env file)
  GEMINI_API_KEY: getEnvVar('GEMINI_API_KEY', 'YOUR_GEMINI_API_KEY'),
  MONGODB_API_KEY: getEnvVar('MONGODB_API_KEY', 'YOUR_MONGODB_API_KEY'),
  MONGODB_CLUSTER_URL: getEnvVar('MONGODB_CLUSTER_URL', 'YOUR_CLUSTER_URL'),
  MONGODB_DATABASE: getEnvVar('MONGODB_DATABASE', 'gatekeeper_db'),
  MONGODB_COLLECTION: getEnvVar('MONGODB_COLLECTION', 'entries'),
};

// Log configuration status
console.log('[env.ts] ===== Environment configuration loaded =====');
const loadedKey = ENV.GEMINI_API_KEY;
console.log('[env.ts] GEMINI_API_KEY:', loadedKey ? `${loadedKey.substring(0, 10)}...` : 'NOT SET');
console.log('[env.ts] GEMINI_API_KEY length:', loadedKey?.length || 0);
console.log('[env.ts] GEMINI_API_KEY is valid:', loadedKey && loadedKey !== 'YOUR_GEMINI_API_KEY' && loadedKey.length > 30);
console.log('[env.ts] ============================================');
