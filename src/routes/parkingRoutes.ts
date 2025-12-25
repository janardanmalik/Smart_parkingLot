import express, { Request, Response, Router } from 'express';
import { ParkingService } from '../services/ParkingService';
import { ParkingAllocationService } from '../services/ParkingAllocationService';
import { VehicleType } from '../types';

const router: Router = express.Router();
const parkingService = new ParkingService();
const allocationService = new ParkingAllocationService();

/**
 * POST /api/parking/check-in
 * Check in a vehicle and allocate a parking spot
 */
router.post('/check-in', async (req: Request, res: Response) => {
  try {
    const { licensePlate, vehicleType } = req.body;

    if (!licensePlate || !vehicleType) {
      return res.status(400).json({
        error: 'Missing required fields: licensePlate and vehicleType'
      });
    }

    if (!Object.values(VehicleType).includes(vehicleType)) {
      return res.status(400).json({
        error: `Invalid vehicle type. Must be one of: ${Object.values(VehicleType).join(', ')}`
      });
    }

    const transaction = await parkingService.checkIn(
      licensePlate.toUpperCase(),
      vehicleType
    );

    res.status(201).json({
      message: 'Vehicle checked in successfully',
      transaction: {
        id: transaction._id,
        licensePlate: transaction.vehicleLicensePlate,
        vehicleType: transaction.vehicleType,
        spotId: transaction.spotId,
        entryTime: transaction.entryTime
      }
    });
  } catch (error: any) {
    if (error.message.includes('already has an active')) {
      return res.status(409).json({ error: error.message });
    }
    if (error.message.includes('No available parking spots')) {
      return res.status(503).json({ error: error.message });
    }
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

/**
 * POST /api/parking/check-out
 * Check out a vehicle and calculate parking fee
 */
router.post('/check-out', async (req: Request, res: Response) => {
  try {
    const { licensePlate } = req.body;

    if (!licensePlate) {
      return res.status(400).json({
        error: 'Missing required field: licensePlate'
      });
    }

    const transaction = await parkingService.checkOut(licensePlate.toUpperCase());

    res.json({
      message: 'Vehicle checked out successfully',
      transaction: {
        id: transaction._id,
        licensePlate: transaction.vehicleLicensePlate,
        vehicleType: transaction.vehicleType,
        entryTime: transaction.entryTime,
        exitTime: transaction.exitTime,
        fee: transaction.fee,
        duration: transaction.exitTime && transaction.entryTime
          ? Math.ceil((transaction.exitTime.getTime() - transaction.entryTime.getTime()) / (1000 * 60 * 60))
          : 0
      }
    });
  } catch (error: any) {
    if (error.message.includes('No active parking session')) {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

/**
 * GET /api/parking/status/:licensePlate
 * Get parking status for a vehicle
 */
router.get('/status/:licensePlate', async (req: Request, res: Response) => {
  try {
    const { licensePlate } = req.params;
    const transaction = await parkingService.getVehicleStatus(licensePlate.toUpperCase());

    if (!transaction) {
      return res.status(404).json({
        message: 'No active parking session found for this vehicle'
      });
    }

    res.json({
      transaction: {
        id: transaction._id,
        licensePlate: transaction.vehicleLicensePlate,
        vehicleType: transaction.vehicleType,
        spotId: transaction.spotId,
        entryTime: transaction.entryTime,
        status: transaction.status
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

/**
 * GET /api/parking/active
 * Get all active parking transactions
 */
router.get('/active', async (req: Request, res: Response) => {
  try {
    const transactions = await parkingService.getAllActiveTransactions();
    
    res.json({
      count: transactions.length,
      transactions: transactions.map(t => ({
        id: t._id,
        licensePlate: t.vehicleLicensePlate,
        vehicleType: t.vehicleType,
        spotId: t.spotId,
        entryTime: t.entryTime
      }))
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

/**
 * GET /api/parking/history/:licensePlate
 * Get parking history for a vehicle
 */
router.get('/history/:licensePlate', async (req: Request, res: Response) => {
  try {
    const { licensePlate } = req.params;
    const limit = parseInt(req.query.limit as string) || 10;
    
    const history = await parkingService.getVehicleHistory(licensePlate.toUpperCase(), limit);

    res.json({
      count: history.length,
      history: history.map(t => ({
        id: t._id,
        licensePlate: t.vehicleLicensePlate,
        vehicleType: t.vehicleType,
        entryTime: t.entryTime,
        exitTime: t.exitTime,
        fee: t.fee,
        status: t.status
      }))
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

/**
 * GET /api/parking/availability
 * Get real-time parking availability statistics
 */
router.get('/availability', async (req: Request, res: Response) => {
  try {
    const stats = await allocationService.getAvailabilityStats();
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

export default router;
