# GateKeeper AI - Architecture Overview

## Application Structure

### Core Services

1. **AuthService** (`src/services/auth.ts`)
   - Handles guard authentication
   - Manages login/logout
   - Currently uses mock data (should be replaced with MongoDB)

2. **GeminiService** (`src/services/gemini.ts`)
   - Integrates with Google Gemini API
   - Extracts license plate numbers from vehicle images
   - Uses Gemini 1.5 Flash Lite model

3. **MongoDBService** (`src/services/mongodb.ts`)
   - Connects to MongoDB Atlas via Data API
   - Handles entry insertion and retrieval
   - Includes connection checking

4. **StorageService** (`src/services/storage.ts`)
   - Manages AsyncStorage for offline data
   - Handles entry caching
   - Manages offline queue for sync

5. **EntryService** (`src/services/entryService.ts`)
   - Business logic for vehicle entries
   - Regular visitor detection
   - Daily statistics calculation
   - Search functionality
   - Offline sync management

### Screens

1. **LoginScreen** - Guard authentication
2. **DashboardScreen** - Main entry point with stats and scan button
3. **ScanScreen** - Camera capture and entry verification
4. **ManualEntryScreen** - Manual vehicle entry form
5. **HistoryScreen** - Searchable entry history
6. **ProfileScreen** - Guard profile and shift logs

### Navigation Flow

```
Login Screen
    ↓
Main Tabs (Bottom Navigation)
    ├── Entry (Dashboard)
    │   ├── Scan Screen
    │   └── Manual Entry Screen
    ├── History
    └── Profile
```

## Data Flow

### Entry Creation Flow

1. User captures/selects vehicle image
2. Image is compressed (via react-native-image-picker)
3. Image sent to Gemini API for OCR
4. License plate extracted
5. User verifies and adds details (type, notes)
6. Entry saved:
   - Try MongoDB first (if online)
   - Fallback to AsyncStorage (if offline)
   - Queue for sync if offline

### Offline Sync Flow

1. App checks MongoDB connection on startup
2. If offline, entries saved to AsyncStorage
3. Entries added to offline queue
4. When connection restored, queue is processed
5. Sync status indicator updated

## Key Features Implementation

### AI License Plate Scanning
- Uses `react-native-image-picker` for camera access
- Image compression handled by picker options
- Base64 conversion for API upload
- Error handling with manual fallback

### Regular Visitor Detection
- Checks entries from last 7 days
- Flags vehicles with 3+ entries as "Regular"
- Displayed as badge in history

### Hybrid Storage
- Primary: MongoDB Atlas (via Data API)
- Fallback: AsyncStorage (React Native)
- Automatic sync when online
- Status indicator shows sync state

## Environment Configuration

Update `src/config/env.ts` with your API keys:
- `GEMINI_API_KEY` - Google Gemini API key
- `MONGODB_API_KEY` - MongoDB Atlas Data API key
- `MONGODB_CLUSTER_URL` - Your cluster URL
- `MONGODB_DATABASE` - Database name
- `MONGODB_COLLECTION` - Collection name

## Dependencies

### Core
- `react-native` - Mobile framework
- `@react-navigation/*` - Navigation
- `@google/generative-ai` - Gemini API
- `@react-native-async-storage/async-storage` - Local storage
- `react-native-image-picker` - Camera/image selection

### Development
- TypeScript
- ESLint
- Prettier

## Future Enhancements

1. Real authentication with MongoDB
2. Image compression optimization
3. Export functionality (CSV/PDF)
4. Push notifications
5. Biometric authentication
6. Multi-language support
7. Analytics dashboard
8. Admin panel for guard management
