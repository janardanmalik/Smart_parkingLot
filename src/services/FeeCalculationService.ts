import { VehicleType, VEHICLE_FEE_STRUCTURE } from '../types';

export class FeeCalculationService {
  /**
   * Calculates parking fee based on vehicle type and duration
   * 
   * Fee structure:
   * - Base rate applied immediately
   * - Hourly rate for each hour (or partial hour rounded up)
   * - Daily maximum cap applied if staying multiple days
   * 
   * @param vehicleType - Type of vehicle
   * @param entryTime - Entry timestamp
   * @param exitTime - Exit timestamp (defaults to current time if not provided)
   * @returns Calculated fee amount
   */
  calculateFee(
    vehicleType: VehicleType,
    entryTime: Date,
    exitTime: Date = new Date()
  ): number {
    const feeStructure = VEHICLE_FEE_STRUCTURE[vehicleType];
    
    if (!feeStructure) {
      throw new Error(`No fee structure found for vehicle type: ${vehicleType}`);
    }

    // Calculate duration in milliseconds
    const durationMs = exitTime.getTime() - entryTime.getTime();
    
    // If exit time is before entry time, return base rate only
    if (durationMs <= 0) {
      return feeStructure.baseRate;
    }

    // Convert to hours (round up for partial hours)
    const durationHours = Math.ceil(durationMs / (1000 * 60 * 60));
    
    // Calculate days (24 hours = 1 day)
    const days = Math.floor(durationHours / 24);
    const remainingHours = durationHours % 24;

    // Calculate fee
    let fee = feeStructure.baseRate; // Base rate always applied

    if (days > 0) {
      // For multiple days, use daily rate
      fee += days * (feeStructure.dailyRate || 0);
      
      // Add remaining hours
      if (remainingHours > 0) {
        fee += remainingHours * feeStructure.hourlyRate;
      }
      
      // Ensure we don't exceed daily rate for the partial day
      const partialDayFee = remainingHours * feeStructure.hourlyRate;
      const maxPartialDayFee = feeStructure.dailyRate || Infinity;
      if (partialDayFee > maxPartialDayFee) {
        fee = fee - partialDayFee + maxPartialDayFee;
      }
    } else {
      // Single day: hourly rate with daily cap
      const hourlyFee = durationHours * feeStructure.hourlyRate;
      const maxDailyFee = feeStructure.dailyRate || Infinity;
      
      fee += Math.min(hourlyFee, maxDailyFee);
    }

    return Math.round(fee * 100) / 100; // Round to 2 decimal places
  }

  /**
   * Gets the fee structure for a vehicle type
   * 
   * @param vehicleType - Type of vehicle
   * @returns Fee structure object
   */
  getFeeStructure(vehicleType: VehicleType) {
    return VEHICLE_FEE_STRUCTURE[vehicleType];
  }
}
