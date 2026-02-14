# GateKeeper AI - Secure Society Management

A mobile-first React Native application designed for security guards in gated societies or housing complexes. Digitizes the vehicle entry process with AI-powered license plate scanning.

## Features

- **AI License Plate Scanning**: Uses Google Gemini 2.5 Flash Lite for OCR
- **Digital Entry Logging**: Classify vehicles and add notes
- **Smart History & Insights**: Regular visitor detection and searchable history
- **Hybrid Data Storage**: MongoDB Atlas + LocalStorage offline fallback
- **Mobile-First UI**: Touch-friendly design with bottom navigation

## Quick Start (Expo)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure API Keys
Update `src/config/env.ts` with your:
- Google Gemini API key
- MongoDB Atlas Data API credentials

### 3. Start Expo
```bash
npm start
```

Then:
- Press `i` for iOS simulator
- Press `a` for Android emulator  
- Scan QR code with Expo Go app on your phone

### Default Login
- **Guard ID:** `GK-8821`
- **PIN:** `1234`

See [EXPO_SETUP.md](./EXPO_SETUP.md) for detailed Expo setup instructions.

## Tech Stack

- React Native 0.73
- TypeScript
- Google GenAI SDK
- MongoDB Atlas Data API
- AsyncStorage for offline storage
