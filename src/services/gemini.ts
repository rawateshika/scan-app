import {GoogleGenerativeAI} from '@google/generative-ai';
import {ENV} from '../config/env';
import {ImageUtils} from '../utils/imageUtils';

// Log API key status (first 10 chars only for security)
const apiKey = ENV.GEMINI_API_KEY;
console.log('Gemini API Key loaded:', apiKey ? `${apiKey.substring(0, 10)}...` : 'NOT FOUND');
console.log('Full API Key length:', apiKey?.length || 0);

if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY') {
  console.error('ERROR: Gemini API key is not properly configured!');
}

const genAI = new GoogleGenerativeAI(apiKey);

export const GeminiService = {
  async extractLicensePlate(imageUri: string): Promise<string> {
    try {
      // Validate API key
      if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY') {
        throw new Error('Invalid API key: Please configure GEMINI_API_KEY in your .env file');
      }

      // Convert image URI to base64
      const base64Image = await ImageUtils.uriToBase64(imageUri);
      
      // Use Gemini Flash 2.5 Flash Lite model
      const model = genAI.getGenerativeModel({model: 'gemini-2.5-flash-lite'});
      
      const prompt = `Look at this vehicle image carefully and extract the license plate number.

IMPORTANT INSTRUCTIONS:
- Return ONLY the license plate characters/numbers with no spaces, dashes, or special formatting
- If you can see a license plate, return just the alphanumeric characters (e.g., "ABC123" or "XY12AB3456")
- If no license plate is visible or readable, return exactly: "NOT_FOUND"
- Do NOT include any explanation, description, or additional text
- Do NOT include quotes around the plate number
- Do NOT include words like "license plate", "plate number", or similar prefixes

Example valid responses: "ABC123", "XY12AB3456", "NOT_FOUND"`;

      const result = await model.generateContent([
        prompt,
        {
          inlineData: {
            data: base64Image,
            mimeType: 'image/jpeg',
          },
        },
      ]);

      const response = await result.response;
      const text = response.text().trim();
      
      console.log('Gemini API raw response:', text);
      
      // Clean up the response - remove quotes, extra whitespace, and common prefixes
      let plateNumber = text
        .replace(/^["']|["']$/g, '') // Remove surrounding quotes
        .replace(/^license plate[:\s]+/i, '') // Remove "License plate:" prefix
        .replace(/^plate[:\s]+/i, '') // Remove "Plate:" prefix
        .replace(/^number[:\s]+/i, '') // Remove "Number:" prefix
        .replace(/[^\w\s-]/g, '') // Remove special characters except hyphens
        .replace(/\s+/g, '') // Remove all whitespace
        .trim()
        .toUpperCase(); // Convert to uppercase for consistency
      
      console.log('Cleaned plate number:', plateNumber);
      
      // Check for NOT_FOUND or empty responses
      if (plateNumber === 'NOTFOUND' || plateNumber === '' || plateNumber.length < 2) {
        console.warn('License plate not found or too short:', plateNumber);
        throw new Error('License plate not found in image');
      }

      return plateNumber;
    } catch (error: any) {
      console.error('Error extracting license plate:', error);
      
      // Check for quota/rate limit errors (429 status code)
      const errorMessage = error?.message || String(error) || '';
      const errorString = JSON.stringify(error) || '';
      const isQuotaError = 
        errorMessage.includes('quota') || 
        errorMessage.includes('429') ||
        errorMessage.includes('limit exceeded') ||
        errorMessage.includes('exceeded your current quota') ||
        errorString.includes('429') ||
        error?.status === 429 ||
        error?.code === 429;
      
      // Provide more helpful error messages
      if (errorMessage.includes('API key') || errorMessage.includes('invalid')) {
        throw new Error('Invalid API key. Please check your GEMINI_API_KEY in .env file');
      }
      
      if (isQuotaError) {
        console.warn('Gemini API quota exceeded. Check your usage at: https://ai.dev/rate-limit');
        throw new Error('API quota exceeded. Please check your Gemini API usage limits at https://ai.dev/rate-limit');
      }
      
      throw error;
    }
  },

};
