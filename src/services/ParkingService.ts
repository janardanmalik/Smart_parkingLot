import ParkingTransaction, { IParkingTransaction } from '../models/ParkingTransaction';
import ParkingSpot from '../models/ParkingSpot';
import { VehicleType, SpotStatus } from '../types';
import { ParkingAllocationService } from './ParkingAllocationService';
import { FeeCalculationService } from './FeeCalculationService';
import mongoose from 'mongoose';

export class ParkingService {
  private allocationService: ParkingAllocationService;
  private feeService: FeeCalculationService;

  constructor() {
    this.allocationService = new ParkingAllocationService();
    this.feeService = new FeeCalculationService();
  }

  /**
   * Checks in a vehicle and allocates a parking spot
   * Handles concurrency by using MongoDB transactions and optimistic locking
   * 
   * @param licensePlate - Vehicle license plate number
   * @param vehicleType - Type of vehicle
   * @returns Parking transaction object
   */
  async checkIn(
    licensePlate: string,
    vehicleType: VehicleType
  ): Promise<IParkingTransaction> {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Check if vehicle already has an active parking session
      const activeTransaction = await ParkingTransaction.findOne({
        vehicleLicensePlate: licensePlate,
        status: 'ACTIVE'
      }).session(session);

      if (activeTransaction) {
        throw new Error(`Vehicle ${licensePlate} already has an active parking session`);
      }

      // Allocate a parking spot (pass session for transaction consistency)
      const spot = await this.allocationService.allocateSpot(vehicleType, session);
      
      if (!spot) {
        throw new Error('No available parking spots for this vehicle type');
      }

      // Create parking transaction
      const transaction = new ParkingTransaction({
        vehicleLicensePlate: licensePlate,
        vehicleType: vehicleType,
        spotId: spot._id,
        entryTime: new Date(),
        status: 'ACTIVE'
      });

      await transaction.save({ session });

      // Update spot with current vehicle
      await ParkingSpot.findByIdAndUpdate(
        spot._id,
        {
          $set: {
            currentVehicleId: transaction._id,
            updatedAt: new Date()
          }
        },
        { session }
      );

      await session.commitTransaction();
      return transaction;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  /**
   * Checks out a vehicle and calculates parking fee
   * Handles concurrency by using MongoDB transactions
   * 
   * @param licensePlate - Vehicle license plate number
   * @returns Parking transaction with calculated fee
   */
  async checkOut(licensePlate: string): Promise<IParkingTransaction> {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Find active transaction
      const transaction = await ParkingTransaction.findOne({
        vehicleLicensePlate: licensePlate,
        status: 'ACTIVE'
      }).session(session);

      if (!transaction) {
        throw new Error(`No active parking session found for vehicle ${licensePlate}`);
      }

      // Calculate fee
      const exitTime = new Date();
      const fee = this.feeService.calculateFee(
        transaction.vehicleType,
        transaction.entryTime,
        exitTime
      );

      // Update transaction
      transaction.exitTime = exitTime;
      transaction.fee = fee;
      transaction.status = 'COMPLETED';
      await transaction.save({ session });

      // Release parking spot (within transaction)
      await ParkingSpot.findByIdAndUpdate(
        transaction.spotId,
        {
          $set: {
            status: SpotStatus.AVAILABLE,
            currentVehicleId: null,
            updatedAt: new Date()
          }
        },
        { session }
      );

      await session.commitTransaction();
      return transaction;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  /**
   * Gets parking status for a vehicle
   * 
   * @param licensePlate - Vehicle license plate number
   * @returns Active parking transaction or null
   */
  async getVehicleStatus(licensePlate: string): Promise<IParkingTransaction | null> {
    return await ParkingTransaction.findOne({
      vehicleLicensePlate: licensePlate,
      status: 'ACTIVE'
    }).populate('spotId');
  }

  /**
   * Gets all active parking transactions
   * 
   * @returns Array of active parking transactions
   */
  async getAllActiveTransactions(): Promise<IParkingTransaction[]> {
    return await ParkingTransaction.find({ status: 'ACTIVE' })
      .populate('spotId')
      .sort({ entryTime: -1 });
  }

  /**
   * Gets parking history for a vehicle
   * 
   * @param licensePlate - Vehicle license plate number
   * @param limit - Maximum number of records to return
   * @returns Array of parking transactions
   */
  async getVehicleHistory(
    licensePlate: string,
    limit: number = 10
  ): Promise<IParkingTransaction[]> {
    return await ParkingTransaction.find({
      vehicleLicensePlate: licensePlate
    })
      .populate('spotId')
      .sort({ entryTime: -1 })
      .limit(limit);
  }
}
