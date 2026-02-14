# Assets Setup Guide

## Required Assets

The app requires the following image assets. For now, Expo will use default icons, but you should add these for production:

### Required Files (in `assets/` folder):

1. **icon.png** (1024x1024)
   - Main app icon
   - Square format
   - Used for iOS and Android

2. **splash.png** (1284x2778 recommended)
   - Splash screen image
   - Portrait orientation
   - Background color: #1a73e8

3. **adaptive-icon.png** (1024x1024)
   - Android adaptive icon foreground
   - Square format
   - Background color: #1a73e8

4. **favicon.png** (48x48)
   - Web favicon
   - Small square format

## Quick Fix for Development

For now, the app will work without these assets. Expo will use default icons. To add them later:

1. Create or download the images
2. Place them in the `assets/` folder
3. Ensure they match the dimensions above
4. Restart Expo

## Creating Assets

You can use tools like:
- Figma
- Canva
- Adobe Illustrator
- Online icon generators

For the GateKeeper AI logo, use a shield icon with checkmark in blue (#1a73e8).
