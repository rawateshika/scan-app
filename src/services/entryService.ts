import {VehicleEntry, VehicleType} from '../types';
import {MongoDBService} from './mongodb';
import {StorageService} from './storage';

export const EntryService = {
  async saveEntry(
    licensePlate: string,
    vehicleType: VehicleType,
    notes: string,
    guardId: string,
    imageUri?: string
  ): Promise<VehicleEntry> {
    const entry: VehicleEntry = {
      id: Date.now().toString(),
      licensePlate: licensePlate.toUpperCase().trim(),
      vehicleType,
      notes,
      timestamp: new Date().toISOString(),
      guardId,
      imageUri,
      isRegularVisitor: await this.checkRegularVisitor(licensePlate),
    };

    // Save to MongoDB
    const result = await MongoDBService.insertEntry(entry);
    if (result.success) {
      // Also save locally for quick access
      await StorageService.saveEntry(entry);
    }
    
    return entry;
  },

  async checkRegularVisitor(licensePlate: string): Promise<boolean> {
    try {
      const entries = await StorageService.getEntries();
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

      const recentEntries = entries.filter(
        (entry) =>
          entry.licensePlate.toUpperCase() === licensePlate.toUpperCase() &&
          new Date(entry.timestamp) >= oneWeekAgo
      );

      return recentEntries.length >= 3; // Regular if 3+ entries in last week
    } catch (error) {
      console.error('Error checking regular visitor:', error);
      return false;
    }
  },

  async getDailyStats(guardId?: string): Promise<{
    totalEntries: number;
    guests: number;
    residents: number;
    deliveries: number;
    other: number;
  }> {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayStr = today.toISOString();

      const entries = await StorageService.getEntries();
      const todayEntries = entries.filter((entry) => {
        const entryDate = new Date(entry.timestamp);
        entryDate.setHours(0, 0, 0, 0);
        return (
          entryDate.toISOString() === todayStr &&
          (!guardId || entry.guardId === guardId)
        );
      });

      return {
        totalEntries: todayEntries.length,
        guests: todayEntries.filter((e) => e.vehicleType === 'Guest').length,
        residents: todayEntries.filter((e) => e.vehicleType === 'Resident').length,
        deliveries: todayEntries.filter((e) => e.vehicleType === 'Delivery').length,
        other:
          todayEntries.filter(
            (e) => !['Guest', 'Resident', 'Delivery'].includes(e.vehicleType)
          ).length,
      };
    } catch (error) {
      console.error('Error getting daily stats:', error);
      return {
        totalEntries: 0,
        guests: 0,
        residents: 0,
        deliveries: 0,
        other: 0,
      };
    }
  },

  async searchEntries(query: string, vehicleType?: VehicleType): Promise<VehicleEntry[]> {
    try {
      const entries = await StorageService.getEntries();
      const lowerQuery = query.toLowerCase();

      return entries.filter((entry) => {
        const matchesQuery =
          entry.licensePlate.toLowerCase().includes(lowerQuery) ||
          entry.notes?.toLowerCase().includes(lowerQuery);
        const matchesType = !vehicleType || entry.vehicleType === vehicleType;
        return matchesQuery && matchesType;
      });
    } catch (error) {
      console.error('Error searching entries:', error);
      return [];
    }
  },
};
