# GateKeeper AI - Setup Guide

## Prerequisites

- Node.js 18+ installed
- React Native development environment set up
- Android Studio (for Android) or Xcode (for iOS)
- Google Gemini API key
- MongoDB Atlas account with Data API enabled

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```env
GEMINI_API_KEY=your_gemini_api_key_here
MONGODB_API_KEY=your_mongodb_api_key_here
MONGODB_CLUSTER_URL=your_cluster_url_here
MONGODB_DATABASE=gatekeeper_db
MONGODB_COLLECTION=entries
```

**Note:** For React Native, you'll need to use `react-native-config` or set these in your native code. For now, update `src/config/env.ts` directly with your keys for development.

### 3. Get Google Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy the key to your `.env` file

### 4. Set Up MongoDB Atlas Data API

1. Create a MongoDB Atlas account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Enable Data API in your cluster settings
4. Create an API key in the Data API section
5. Get your cluster URL (format: `data.mongodb-api.com`)
6. Update your `.env` file with these values

### 5. Run the Application

#### iOS
```bash
cd ios && pod install && cd ..
npm run ios
```

#### Android
```bash
npm run android
```

## Default Login Credentials

For testing, use these mock credentials:
- **Guard ID:** `GK-8821`
- **PIN:** `1234`

## Features Implemented

✅ AI License Plate Scanning with Google Gemini
✅ Digital Entry Logging with vehicle classification
✅ Smart History & Insights with regular visitor detection
✅ Hybrid Data Storage (MongoDB Atlas + LocalStorage)
✅ Offline mode with sync indicator
✅ Mobile-first UI with bottom navigation
✅ Login system with Guard ID and PIN

## Project Structure

```
src/
├── components/          # Reusable UI components
├── config/             # Configuration files
├── navigation/         # Navigation setup
├── screens/           # Screen components
│   ├── LoginScreen.tsx
│   ├── DashboardScreen.tsx
│   ├── HistoryScreen.tsx
│   ├── ProfileScreen.tsx
│   ├── ScanScreen.tsx
│   └── ManualEntryScreen.tsx
└── services/          # Business logic
    ├── auth.ts
    ├── entryService.ts
    ├── gemini.ts
    ├── mongodb.ts
    └── storage.ts
```

## Troubleshooting

### Camera Permission Issues
- **iOS:** Check `ios/GateKeeperApp/Info.plist` for camera permissions
- **Android:** Check `android/app/src/main/AndroidManifest.xml` for camera permissions

### API Key Issues
- Ensure your Gemini API key is valid and has proper permissions
- Check that the model name matches available models in your API plan

### MongoDB Connection Issues
- Verify your MongoDB Atlas Data API is enabled
- Check that your API key has proper permissions
- Ensure your cluster URL is correct

### Offline Mode
- The app automatically falls back to LocalStorage when offline
- Entries are queued and synced when connection is restored
- Check the sync status indicator on the dashboard

## Next Steps

1. Replace mock guard authentication with real database
2. Add image compression optimization
3. Implement export functionality for history
4. Add push notifications for sync status
5. Enhance error handling and user feedback
