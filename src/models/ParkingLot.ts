import mongoose, { Schema, Document } from 'mongoose';

export interface IParkingLot extends Document {
  name: string;
  totalFloors: number;
  totalSpots: number;
  createdAt: Date;
  updatedAt: Date;
}

const ParkingLotSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
      default: 'Main Parking Lot'
    },
    totalFloors: {
      type: Number,
      required: true,
      default: 1
    },
    totalSpots: {
      type: Number,
      required: true,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<IParkingLot>('ParkingLot', ParkingLotSchema);
