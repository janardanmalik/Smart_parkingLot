/**
 * Example usage script demonstrating the parking lot system
 * This script shows how to use the services programmatically
 */

import mongoose from 'mongoose';
import { ParkingService } from '../services/ParkingService';
import { ParkingAllocationService } from '../services/ParkingAllocationService';
import { VehicleType } from '../types';
import dotenv from 'dotenv';

dotenv.config();

async function exampleUsage() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/parkingLot';

  try {
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB\n');

    const parkingService = new ParkingService();
    const allocationService = new ParkingAllocationService();

    // Example 1: Check availability
    console.log('📊 Parking Availability:');
    const availability = await allocationService.getAvailabilityStats();
    console.log(JSON.stringify(availability, null, 2));
    console.log('\n');

    // Example 2: Check in vehicles
    console.log('🚗 Checking in vehicles...\n');

    const car1 = await parkingService.checkIn('ABC123', VehicleType.CAR);
    console.log(`✅ Car checked in: ${car1.vehicleLicensePlate}`);
    console.log(`   Spot ID: ${car1.spotId}`);
    console.log(`   Entry time: ${car1.entryTime}\n`);

    const motorcycle1 = await parkingService.checkIn('XYZ789', VehicleType.MOTORCYCLE);
    console.log(`✅ Motorcycle checked in: ${motorcycle1.vehicleLicensePlate}`);
    console.log(`   Spot ID: ${motorcycle1.spotId}`);
    console.log(`   Entry time: ${motorcycle1.entryTime}\n`);

    // Example 3: Check availability after check-ins
    console.log('📊 Updated Parking Availability:');
    const updatedAvailability = await allocationService.getAvailabilityStats();
    console.log(JSON.stringify(updatedAvailability, null, 2));
    console.log('\n');

    // Example 4: Get vehicle status
    console.log('🔍 Vehicle Status:');
    const status = await parkingService.getVehicleStatus('ABC123');
    if (status) {
      console.log(`License: ${status.vehicleLicensePlate}`);
      console.log(`Type: ${status.vehicleType}`);
      console.log(`Status: ${status.status}`);
      console.log(`Entry: ${status.entryTime}\n`);
    }

    // Example 5: Get all active transactions
    console.log('📋 All Active Parkings:');
    const active = await parkingService.getAllActiveTransactions();
    console.log(`Total active: ${active.length}`);
    active.forEach(t => {
      console.log(`  - ${t.vehicleLicensePlate} (${t.vehicleType}) - Entry: ${t.entryTime}`);
    });
    console.log('\n');

    // Example 6: Simulate time passing and check out
    console.log('⏳ Simulating 2 hours parking time...\n');
    // In real scenario, time passes naturally
    // For demo, we'll just check out

    const checkout = await parkingService.checkOut('ABC123');
    console.log('🚗 Vehicle checked out:');
    console.log(`   License: ${checkout.vehicleLicensePlate}`);
    console.log(`   Entry: ${checkout.entryTime}`);
    console.log(`   Exit: ${checkout.exitTime}`);
    console.log(`   Fee: $${checkout.fee?.toFixed(2)}`);
    const duration = checkout.exitTime && checkout.entryTime
      ? Math.ceil((checkout.exitTime.getTime() - checkout.entryTime.getTime()) / (1000 * 60))
      : 0;
    console.log(`   Duration: ${duration} minutes\n`);

    // Example 7: Final availability
    console.log('📊 Final Parking Availability:');
    const finalAvailability = await allocationService.getAvailabilityStats();
    console.log(JSON.stringify(finalAvailability, null, 2));

    await mongoose.disconnect();
    console.log('\n✅ Example completed');
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

exampleUsage();
