import ParkingSpot, { IParkingSpot } from '../models/ParkingSpot';
import { VehicleType, SpotSize, SpotStatus, VEHICLE_TYPE_TO_SPOT_SIZE } from '../types';
import mongoose from 'mongoose';

export class ParkingAllocationService {
  /**
   * Allocates an available parking spot for a vehicle based on its type
   * Uses a greedy algorithm: finds the first available spot of appropriate size or larger
   * 
   * @param vehicleType - Type of vehicle entering
   * @param session - Optional MongoDB session for transaction handling
   * @returns Allocated parking spot or null if no spot available
   */
  async allocateSpot(
    vehicleType: VehicleType,
    session?: mongoose.ClientSession
  ): Promise<IParkingSpot | null> {
    const requiredSpotSize = VEHICLE_TYPE_TO_SPOT_SIZE[vehicleType];
    
    // Priority order: exact match, then larger sizes
    const spotSizes = this.getCompatibleSpotSizes(requiredSpotSize);

    // Use transaction to ensure atomic allocation
    const shouldManageSession = !session;
    const activeSession = session || await mongoose.startSession();
    
    if (shouldManageSession) {
      activeSession.startTransaction();
    }

    try {
      // Find and lock an available spot
      // Using findOneAndUpdate to atomically update status and prevent race conditions
      for (const spotSize of spotSizes) {
        const spot = await ParkingSpot.findOneAndUpdate(
          {
            spotSize: spotSize,
            status: SpotStatus.AVAILABLE
          },
          {
            $set: {
              status: SpotStatus.OCCUPIED,
              updatedAt: new Date()
            }
          },
          {
            session: activeSession,
            sort: { floor: 1, spotNumber: 1 }, // Prefer lower floors and earlier spots
            new: true
          }
        );

        if (spot) {
          // If we're managing the session, commit it
          // Otherwise, let the caller manage the transaction
          if (shouldManageSession) {
            await activeSession.commitTransaction();
            await activeSession.endSession();
          }
          return spot;
        }
      }

      // No spot found
      if (shouldManageSession) {
        await activeSession.abortTransaction();
        await activeSession.endSession();
      }
      return null;
    } catch (error) {
      if (shouldManageSession) {
        await activeSession.abortTransaction();
        await activeSession.endSession();
      }
      throw error;
    }
  }

  /**
   * Releases a parking spot and marks it as available
   * 
   * @param spotId - ID of the parking spot to release
   */
  async releaseSpot(spotId: mongoose.Types.ObjectId): Promise<void> {
    await ParkingSpot.findByIdAndUpdate(
      spotId,
      {
        $set: {
          status: SpotStatus.AVAILABLE,
          currentVehicleId: null,
          updatedAt: new Date()
        }
      }
    );
  }

  /**
   * Gets compatible spot sizes for a vehicle type
   * A vehicle can park in a spot of its required size or larger
   * 
   * @param requiredSize - Minimum spot size required
   * @returns Array of compatible spot sizes in priority order
   */
  private getCompatibleSpotSizes(requiredSize: SpotSize): SpotSize[] {
    const sizeOrder: SpotSize[] = [SpotSize.SMALL, SpotSize.MEDIUM, SpotSize.LARGE];
    const requiredIndex = sizeOrder.indexOf(requiredSize);
    
    if (requiredIndex === -1) {
      return [];
    }

    // Return sizes from required size to largest (prefer exact match first)
    return sizeOrder.slice(requiredIndex);
  }

  /**
   * Gets real-time availability statistics
   * 
   * @returns Object with availability counts by spot size
   */
  async getAvailabilityStats(): Promise<{
    total: number;
    available: number;
    occupied: number;
    bySize: Record<SpotSize, { total: number; available: number; occupied: number }>;
  }> {
    const spots = await ParkingSpot.find();
    
    const stats = {
      total: spots.length,
      available: 0,
      occupied: 0,
      bySize: {
        [SpotSize.SMALL]: { total: 0, available: 0, occupied: 0 },
        [SpotSize.MEDIUM]: { total: 0, available: 0, occupied: 0 },
        [SpotSize.LARGE]: { total: 0, available: 0, occupied: 0 }
      }
    };

    spots.forEach(spot => {
      stats.bySize[spot.spotSize].total++;
      
      if (spot.status === SpotStatus.AVAILABLE) {
        stats.available++;
        stats.bySize[spot.spotSize].available++;
      } else if (spot.status === SpotStatus.OCCUPIED) {
        stats.occupied++;
        stats.bySize[spot.spotSize].occupied++;
      }
    });

    return stats;
  }
}
