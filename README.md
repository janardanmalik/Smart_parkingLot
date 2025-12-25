# Smart Parking Lot Backend System

A low-level architecture implementation for a smart parking lot management system built with Node.js, TypeScript, and MongoDB.

## Features

- ✅ **Automatic Spot Allocation**: Intelligently assigns parking spots based on vehicle size (motorcycle, car, bus)
- ✅ **Check-In/Check-Out**: Records entry and exit times for vehicles
- ✅ **Fee Calculation**: Calculates parking fees based on duration and vehicle type
- ✅ **Real-Time Availability**: Updates parking spot availability in real-time
- ✅ **Concurrency Handling**: Uses MongoDB transactions to handle simultaneous entries/exits
- ✅ **RESTful API**: Clean API endpoints for all parking operations

## Architecture Overview

### Data Models

1. **ParkingSpot**: Represents individual parking spots with size, floor, and status
2. **ParkingTransaction**: Records vehicle entries, exits, and fees
3. **ParkingLot**: Overall parking lot configuration

### Core Services

1. **ParkingAllocationService**: Handles spot allocation algorithm
   - Finds available spots based on vehicle type
   - Uses greedy algorithm with exact match preference
   - Supports upward compatibility (cars can use bus spots)

2. **FeeCalculationService**: Calculates parking fees
   - Base rate + hourly rate structure
   - Daily maximum cap
   - Supports multi-day parking

3. **ParkingService**: Main parking operations
   - Check-in with concurrent allocation
   - Check-out with fee calculation
   - Transaction management with MongoDB sessions

### Concurrency Handling

The system uses MongoDB transactions and sessions to ensure:
- Atomic spot allocation (no double-booking)
- Consistent check-in/check-out operations
- Real-time availability updates

## Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose
- **Framework**: Express.js
- **Package Manager**: npm

## Project Structure

```
parkingLot/
├── src/
│   ├── config/
│   │   └── database.ts          # MongoDB connection
│   ├── models/
│   │   ├── ParkingSpot.ts       # Parking spot schema
│   │   ├── ParkingTransaction.ts # Transaction schema
│   │   └── ParkingLot.ts         # Parking lot schema
│   ├── services/
│   │   ├── ParkingAllocationService.ts  # Spot allocation logic
│   │   ├── FeeCalculationService.ts     # Fee calculation logic
│   │   └── ParkingService.ts            # Main parking operations
│   ├── routes/
│   │   └── parkingRoutes.ts     # API endpoints
│   ├── scripts/
│   │   └── initParkingLot.ts    # Database initialization
│   ├── types/
│   │   └── index.ts             # Type definitions
│   └── index.ts                 # Server entry point
├── package.json
├── tsconfig.json
└── README.md
```

## Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Set up environment variables**:
Create a `.env` file in the root directory:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/parkingLot
NODE_ENV=development
```

3. **Ensure MongoDB is running**:
Make sure MongoDB is installed and running on your system.

4. **Initialize the database**:
```bash
npm run build
node dist/scripts/initParkingLot.js
```

Or using ts-node-dev:
```bash
npx ts-node src/scripts/initParkingLot.ts
```

5. **Start the server**:
```bash
# Development mode
npm run dev

# Production mode
npm run build
npm start
```

## API Endpoints

### Check-In Vehicle
```http
POST /api/parking/check-in
Content-Type: application/json

{
  "licensePlate": "ABC123",
  "vehicleType": "CAR"
}
```

**Vehicle Types**: `MOTORCYCLE`, `CAR`, `BUS`

### Check-Out Vehicle
```http
POST /api/parking/check-out
Content-Type: application/json

{
  "licensePlate": "ABC123"
}
```

### Get Vehicle Status
```http
GET /api/parking/status/:licensePlate
```

### Get All Active Parkings
```http
GET /api/parking/active
```

### Get Vehicle History
```http
GET /api/parking/history/:licensePlate?limit=10
```

### Get Parking Availability
```http
GET /api/parking/availability
```

### Health Check
```http
GET /health
```

## Parking Fee Structure

| Vehicle Type | Base Rate | Hourly Rate | Daily Maximum |
|-------------|-----------|-------------|---------------|
| Motorcycle  | $5        | $2/hour     | $30/day       |
| Car         | $10       | $5/hour     | $50/day       |
| Bus         | $20       | $10/hour    | $100/day      |

**Fee Calculation**:
- Base rate is always applied
- Hourly rate for each hour (or partial hour rounded up)
- Daily maximum cap applied to prevent excessive fees
- Multi-day parking uses daily rates

## Spot Allocation Algorithm

The system uses a greedy allocation strategy:

1. **Exact Match First**: Prefers spots matching vehicle size exactly
2. **Upward Compatibility**: Allows vehicles to use larger spots if needed
   - Motorcycles can use any spot
   - Cars can use medium or large spots
   - Buses can only use large spots
3. **Floor Preference**: Prefers lower floors and earlier spot numbers
4. **Concurrency Safe**: Uses MongoDB transactions to prevent race conditions

## Example Usage

### Check-In a Car
```bash
curl -X POST http://localhost:3000/api/parking/check-in \
  -H "Content-Type: application/json" \
  -d '{
    "licensePlate": "ABC123",
    "vehicleType": "CAR"
  }'
```

### Check-Out
```bash
curl -X POST http://localhost:3000/api/parking/check-out \
  -H "Content-Type: application/json" \
  -d '{
    "licensePlate": "ABC123"
  }'
```

### Check Availability
```bash
curl http://localhost:3000/api/parking/availability
```

## Concurrency Handling

The system handles concurrent operations through:

1. **MongoDB Transactions**: All check-in/check-out operations use transactions
2. **Atomic Updates**: Spot allocation uses `findOneAndUpdate` with session locks
3. **Optimistic Locking**: Prevents double-booking of parking spots
4. **Session Management**: Ensures data consistency across related operations

## Future Enhancements

- [ ] Payment integration
- [ ] Reservation system
- [ ] Real-time notifications
- [ ] Analytics and reporting
- [ ] Multi-tenant support
- [ ] Redis caching for availability
- [ ] WebSocket support for real-time updates

## License

ISC


