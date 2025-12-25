import mongoose, { Schema, Document } from 'mongoose';
import { SpotSize, SpotStatus } from '../types';

export interface IParkingSpot extends Document {
  spotNumber: string;
  floor: number;
  spotSize: SpotSize;
  status: SpotStatus;
  currentVehicleId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ParkingSpotSchema: Schema = new Schema(
  {
    spotNumber: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    floor: {
      type: Number,
      required: true,
      index: true
    },
    spotSize: {
      type: String,
      enum: Object.values(SpotSize),
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: Object.values(SpotStatus),
      default: SpotStatus.AVAILABLE,
      index: true
    },
    currentVehicleId: {
      type: Schema.Types.ObjectId,
      ref: 'ParkingTransaction',
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Compound index for efficient queries
ParkingSpotSchema.index({ floor: 1, spotSize: 1, status: 1 });
ParkingSpotSchema.index({ status: 1, spotSize: 1 });

export default mongoose.model<IParkingSpot>('ParkingSpot', ParkingSpotSchema);
