/**
 * Image utility functions for compression and format conversion
 * Expo-compatible version
 */

import * as FileSystem from 'expo-file-system';

export const ImageUtils = {
  /**
   * Compress image by reducing quality and dimensions
   * Note: Compression is handled by expo-image-picker options
   */
  async compressImage(
    uri: string,
    maxWidth: number = 800,
    maxHeight: number = 800,
    quality: number = 0.8
  ): Promise<string> {
    // Compression is handled by expo-image-picker options
    return uri;
  },

  /**
   * Convert image URI to base64 for API uploads
   * Expo-compatible version using FileSystem
   */
  async uriToBase64(uri: string): Promise<string> {
    try {
      // Use Expo FileSystem for better compatibility
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      return base64;
    } catch (error) {
      console.error('Error converting URI to base64:', error);
      // Fallback to fetch method
      try {
        const response = await fetch(uri);
        const blob = await response.blob();
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64 = reader.result as string;
            const base64Data = base64.includes(',') ? base64.split(',')[1] : base64;
            resolve(base64Data);
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      } catch (fallbackError) {
        console.error('Fallback conversion also failed:', fallbackError);
        throw fallbackError;
      }
    }
  },
};
