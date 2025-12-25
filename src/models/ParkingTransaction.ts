import mongoose, { Schema, Document } from 'mongoose';
import { VehicleType } from '../types';

export interface IParkingTransaction extends Document {
  vehicleLicensePlate: string;
  vehicleType: VehicleType;
  spotId: mongoose.Types.ObjectId;
  entryTime: Date;
  exitTime?: Date;
  fee?: number;
  status: 'ACTIVE' | 'COMPLETED';
  createdAt: Date;
  updatedAt: Date;
}

const ParkingTransactionSchema: Schema = new Schema(
  {
    vehicleLicensePlate: {
      type: String,
      required: true,
      index: true
    },
    vehicleType: {
      type: String,
      enum: Object.values(VehicleType),
      required: true
    },
    spotId: {
      type: Schema.Types.ObjectId,
      ref: 'ParkingSpot',
      required: true,
      index: true
    },
    entryTime: {
      type: Date,
      required: true,
      default: Date.now
    },
    exitTime: {
      type: Date,
      default: null
    },
    fee: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'COMPLETED'],
      default: 'ACTIVE',
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Index for finding active transactions
ParkingTransactionSchema.index({ status: 1, vehicleLicensePlate: 1 });

export default mongoose.model<IParkingTransaction>('ParkingTransaction', ParkingTransactionSchema);
