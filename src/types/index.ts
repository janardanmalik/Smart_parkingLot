export enum VehicleType {
  MOTORCYCLE = 'MOTORCYCLE',
  CAR = 'CAR',
  BUS = 'BUS'
}

export enum SpotSize {
  SMALL = 'SMALL',    // For motorcycles
  MEDIUM = 'MEDIUM',  // For cars
  LARGE = 'LARGE'     // For buses
}

export enum SpotStatus {
  AVAILABLE = 'AVAILABLE',
  OCCUPIED = 'OCCUPIED',
  RESERVED = 'RESERVED',
  MAINTENANCE = 'MAINTENANCE'
}

export interface ParkingFee {
  baseRate: number;
  hourlyRate: number;
  dailyRate?: number;
}

export const VEHICLE_TYPE_TO_SPOT_SIZE: Record<VehicleType, SpotSize> = {
  [VehicleType.MOTORCYCLE]: SpotSize.SMALL,
  [VehicleType.CAR]: SpotSize.MEDIUM,
  [VehicleType.BUS]: SpotSize.LARGE
};

export const VEHICLE_FEE_STRUCTURE: Record<VehicleType, ParkingFee> = {
  [VehicleType.MOTORCYCLE]: {
    baseRate: 5,      // $5 base fee
    hourlyRate: 2,    // $2 per hour
    dailyRate: 30     // $30 per day (max)
  },
  [VehicleType.CAR]: {
    baseRate: 10,     // $10 base fee
    hourlyRate: 5,    // $5 per hour
    dailyRate: 50     // $50 per day (max)
  },
  [VehicleType.BUS]: {
    baseRate: 20,     // $20 base fee
    hourlyRate: 10,   // $10 per hour
    dailyRate: 100    // $100 per day (max)
  }
};
