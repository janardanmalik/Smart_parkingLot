import mongoose from 'mongoose';
import ParkingSpot from '../models/ParkingSpot';
import ParkingLot from '../models/ParkingLot';
import { SpotSize, SpotStatus } from '../types';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Initialize parking lot with sample parking spots
 * This script creates a parking lot with multiple floors and spots of different sizes
 */
async function initParkingLot() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/parkingLot';

  try {
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Clear existing data (optional - comment out if you want to preserve data)
    await ParkingSpot.deleteMany({});
    await ParkingLot.deleteMany({});

    // Create parking lot
    const parkingLot = new ParkingLot({
      name: 'Smart Parking Lot',
      totalFloors: 3,
      totalSpots: 0
    });
    await parkingLot.save();

    // Configuration for parking spots
    const floors = 3;
    const spotsPerFloor = 30;
    const spotDistribution = {
      [SpotSize.SMALL]: 0.3,   // 30% small spots (motorcycles)
      [SpotSize.MEDIUM]: 0.6,  // 60% medium spots (cars)
      [SpotSize.LARGE]: 0.1    // 10% large spots (buses)
    };

    const spots: any[] = [];
    let spotNumber = 1;

    for (let floor = 1; floor <= floors; floor++) {
      let smallSpots = Math.floor(spotsPerFloor * spotDistribution[SpotSize.SMALL]);
      let mediumSpots = Math.floor(spotsPerFloor * spotDistribution[SpotSize.MEDIUM]);
      let largeSpots = Math.floor(spotsPerFloor * spotDistribution[SpotSize.LARGE]);
      
      // Adjust for rounding
      const total = smallSpots + mediumSpots + largeSpots;
      if (total < spotsPerFloor) {
        mediumSpots += spotsPerFloor - total;
      }

      // Create small spots
      for (let i = 0; i < smallSpots; i++) {
        spots.push({
          spotNumber: `F${floor}-S${spotNumber.toString().padStart(3, '0')}`,
          floor: floor,
          spotSize: SpotSize.SMALL,
          status: SpotStatus.AVAILABLE
        });
        spotNumber++;
      }

      // Create medium spots
      for (let i = 0; i < mediumSpots; i++) {
        spots.push({
          spotNumber: `F${floor}-M${spotNumber.toString().padStart(3, '0')}`,
          floor: floor,
          spotSize: SpotSize.MEDIUM,
          status: SpotStatus.AVAILABLE
        });
        spotNumber++;
      }

      // Create large spots
      for (let i = 0; i < largeSpots; i++) {
        spots.push({
          spotNumber: `F${floor}-L${spotNumber.toString().padStart(3, '0')}`,
          floor: floor,
          spotSize: SpotSize.LARGE,
          status: SpotStatus.AVAILABLE
        });
        spotNumber++;
      }
    }

    // Insert all spots
    await ParkingSpot.insertMany(spots);

    // Update parking lot with total spots count
    parkingLot.totalSpots = spots.length;
    await parkingLot.save();

    console.log(`✅ Created ${floors} floors with ${spots.length} total parking spots`);
    console.log(`   - Small spots (Motorcycles): ${spots.filter(s => s.spotSize === SpotSize.SMALL).length}`);
    console.log(`   - Medium spots (Cars): ${spots.filter(s => s.spotSize === SpotSize.MEDIUM).length}`);
    console.log(`   - Large spots (Buses): ${spots.filter(s => s.spotSize === SpotSize.LARGE).length}`);

    await mongoose.disconnect();
    console.log('✅ Database initialization complete');
  } catch (error) {
    console.error('❌ Error initializing parking lot:', error);
    process.exit(1);
  }
}

initParkingLot();
