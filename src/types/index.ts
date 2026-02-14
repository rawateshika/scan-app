export interface Guard {
  id: string;
  name: string;
  pin: string;
  role?: string;
  gateLocation?: string;
}

export interface VehicleEntry {
  id: string;
  licensePlate: string;
  vehicleType: VehicleType;
  notes?: string;
  timestamp: string;
  guardId: string;
  imageUri?: string;
  isRegularVisitor: boolean;
}

export type VehicleType = 'Resident' | 'Guest' | 'Delivery' | 'Taxi/Cab' | 'Staff/Maid' | 'Other';

export interface DailyStats {
  totalEntries: number;
  guests: number;
  residents: number;
  deliveries: number;
  other: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
