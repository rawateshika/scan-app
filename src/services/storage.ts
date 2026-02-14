import AsyncStorage from '@react-native-async-storage/async-storage';
import {VehicleEntry} from '../types';

const STORAGE_KEYS = {
  ENTRIES: '@gatekeeper:entries',
  GUARD: '@gatekeeper:guard',
};

export const StorageService = {
  // Entries
  async getEntries(): Promise<VehicleEntry[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.ENTRIES);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting entries:', error);
      return [];
    }
  },

  async saveEntry(entry: VehicleEntry): Promise<void> {
    try {
      const entries = await this.getEntries();
      entries.push(entry);
      await AsyncStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
    } catch (error) {
      console.error('Error saving entry:', error);
      throw error;
    }
  },

  async saveEntries(entries: VehicleEntry[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
    } catch (error) {
      console.error('Error saving entries:', error);
      throw error;
    }
  },

  // Guard session
  async getGuard(): Promise<any | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.GUARD);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting guard:', error);
      return null;
    }
  },

  async saveGuard(guard: any): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.GUARD, JSON.stringify(guard));
    } catch (error) {
      console.error('Error saving guard:', error);
      throw error;
    }
  },

  async clearGuard(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.GUARD);
    } catch (error) {
      console.error('Error clearing guard:', error);
    }
  },
};
