import {StorageService} from './storage';

// Mock guard database - in production, this would be in MongoDB
const MOCK_GUARDS = [
  {id: 'GK-8821', name: 'Ram Singh', pin: '1234', role: 'Head Security Guard', gateLocation: 'Main Entrance'},
  {id: 'GK-8822', name: 'Shyam Kumar', pin: '5678', role: 'Security Guard', gateLocation: 'Back Gate'},
];

export const AuthService = {
  async login(guardId: string, pin: string): Promise<{success: boolean; guard?: any; error?: string}> {
    try {
      const guard = MOCK_GUARDS.find(
        (g) => g.id.toUpperCase() === guardId.toUpperCase() && g.pin === pin
      );

      if (!guard) {
        return {
          success: false,
          error: 'Invalid Guard ID or PIN',
        };
      }

      await StorageService.saveGuard(guard);
      return {
        success: true,
        guard,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Login failed',
      };
    }
  },

  async logout(): Promise<void> {
    await StorageService.clearGuard();
  },

  async getCurrentGuard(): Promise<any | null> {
    return await StorageService.getGuard();
  },

  async isAuthenticated(): Promise<boolean> {
    const guard = await StorageService.getGuard();
    return guard !== null;
  },
};
