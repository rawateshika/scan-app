# Expo Setup Guide

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Update `src/config/env.ts` with your API keys:
- `GEMINI_API_KEY` - Google Gemini API key
- `MONGODB_API_KEY` - MongoDB Atlas Data API key
- `MONGODB_CLUSTER_URL` - Your MongoDB cluster URL
- `MONGODB_DATABASE` - Database name (default: `gatekeeper_db`)

### 3. Start Expo Development Server

```bash
npm start
```

This will open the Expo DevTools. You can then:
- Press `i` to open in iOS simulator
- Press `a` to open in Android emulator
- Scan the QR code with Expo Go app on your physical device

## Running on Physical Device

### iOS
1. Install Expo Go from App Store
2. Scan QR code from terminal/Expo DevTools
3. App will load on your device

### Android
1. Install Expo Go from Google Play Store
2. Scan QR code from terminal/Expo DevTools
3. App will load on your device

## Development Commands

```bash
# Start Expo
npm start

# Start with specific platform
npm run ios      # iOS simulator
npm run android  # Android emulator
npm run web      # Web browser

# Clear cache and restart
npm start -- --clear
```

## Important Notes

### Camera Permissions
- Camera permissions are automatically requested when you try to scan
- Make sure to grant permissions when prompted

### API Keys
- Update `src/config/env.ts` with your actual API keys
- For production, use `expo-constants` or `react-native-config` with Expo config plugins

### Assets
- Add your app icon to `assets/icon.png` (1024x1024)
- Add splash screen to `assets/splash.png` (1284x2778)
- Add adaptive icon to `assets/adaptive-icon.png` (1024x1024)

## Troubleshooting

### Metro Bundler Issues
```bash
npm start -- --reset-cache
```

### Clear Expo Cache
```bash
expo start -c
```

### Reinstall Dependencies
```bash
rm -rf node_modules
npm install
```

### iOS Simulator Not Opening
- Make sure Xcode is installed
- Run `xcode-select --install` if needed
- Check that iOS simulator is available: `xcrun simctl list devices`

### Android Emulator Not Opening
- Make sure Android Studio is installed
- Create an Android Virtual Device (AVD) in Android Studio
- Make sure emulator is running before starting Expo

## Building for Production

### Development Build
```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure build
eas build:configure

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android
```

### Environment Variables in Production
Use Expo config plugins or EAS secrets:
```bash
eas secret:create --scope project --name GEMINI_API_KEY --value your_key
eas secret:create --scope project --name MONGODB_API_KEY --value your_key
```

## Default Login Credentials

- **Guard ID:** `GK-8821`
- **PIN:** `1234`

## Features Available in Expo

✅ All core features work in Expo:
- AI License Plate Scanning
- Digital Entry Logging
- Smart History & Insights
- Hybrid Data Storage
- Offline Mode
- Mobile-First UI

## Next Steps

1. Install dependencies: `npm install`
2. Configure API keys in `src/config/env.ts`
3. Start Expo: `npm start`
4. Scan QR code with Expo Go app
5. Test the app!
