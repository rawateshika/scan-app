/**
 * Script to create placeholder assets for Expo
 * Run: node scripts/create-assets.js
 */

const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, '../assets');

// Create assets directory if it doesn't exist
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, {recursive: true});
}

// Note: This script creates placeholder files
// In production, replace these with actual image assets
console.log('Assets directory ready. Please add:');
console.log('- icon.png (1024x1024)');
console.log('- splash.png (1284x2778)');
console.log('- adaptive-icon.png (1024x1024)');
console.log('- favicon.png (48x48)');
