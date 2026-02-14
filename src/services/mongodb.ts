import {ENV} from '../config/env';
import {VehicleEntry, ApiResponse} from '../types';

const MONGODB_DATA_API_URL = `https://${ENV.MONGODB_CLUSTER_URL}/api/atlas/v1.0`;

export const MongoDBService = {
  async insertEntry(entry: VehicleEntry): Promise<ApiResponse<VehicleEntry>> {
    try {
      const response = await fetch(
        `${MONGODB_DATA_API_URL}/groups/${ENV.MONGODB_DATABASE}/collections/${ENV.MONGODB_COLLECTION}/documents`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'api-key': ENV.MONGODB_API_KEY,
          },
          body: JSON.stringify({
            document: entry,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`MongoDB API error: ${response.statusText}`);
      }

      const data = await response.json();
      return {
        success: true,
        data: data.document,
      };
    } catch (error) {
      console.error('Error inserting entry to MongoDB:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },

  async getEntries(guardId?: string, startDate?: string, endDate?: string): Promise<ApiResponse<VehicleEntry[]>> {
    try {
      let filter: any = {};
      if (guardId) {
        filter.guardId = guardId;
      }
      if (startDate || endDate) {
        filter.timestamp = {};
        if (startDate) filter.timestamp.$gte = startDate;
        if (endDate) filter.timestamp.$lte = endDate;
      }

      const response = await fetch(
        `${MONGODB_DATA_API_URL}/groups/${ENV.MONGODB_DATABASE}/collections/${ENV.MONGODB_COLLECTION}/documents`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'api-key': ENV.MONGODB_API_KEY,
          },
          body: JSON.stringify({
            filter,
            limit: 1000,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`MongoDB API error: ${response.statusText}`);
      }

      const data = await response.json();
      return {
        success: true,
        data: data.documents || [],
      };
    } catch (error) {
      console.error('Error fetching entries from MongoDB:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        data: [],
      };
    }
  },
};
