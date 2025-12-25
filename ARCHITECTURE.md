# Architecture Documentation

## System Design Overview

This document describes the low-level architecture of the Smart Parking Lot Backend System.

## Database Schema

### ParkingSpot Collection
```typescript
{
  _id: ObjectId,
  spotNumber: String (unique, indexed),
  floor: Number (indexed),
  spotSize: Enum ['SMALL', 'MEDIUM', 'LARGE'] (indexed),
  status: Enum ['AVAILABLE', 'OCCUPIED', 'RESERVED', 'MAINTENANCE'] (indexed),
  currentVehicleId: ObjectId (ref: ParkingTransaction),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- Single: `spotNumber`, `floor`, `spotSize`, `status`
- Compound: `{ floor: 1, spotSize: 1, status: 1 }`, `{ status: 1, spotSize: 1 }`

### ParkingTransaction Collection
```typescript
{
  _id: ObjectId,
  vehicleLicensePlate: String (indexed),
  vehicleType: Enum ['MOTORCYCLE', 'CAR', 'BUS'],
  spotId: ObjectId (ref: ParkingSpot, indexed),
  entryTime: Date,
  exitTime: Date (nullable),
  fee: Number,
  status: Enum ['ACTIVE', 'COMPLETED'] (indexed),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- Single: `vehicleLicensePlate`, `spotId`, `status`
- Compound: `{ status: 1, vehicleLicensePlate: 1 }`

### ParkingLot Collection
```typescript
{
  _id: ObjectId,
  name: String,
  totalFloors: Number,
  totalSpots: Number,
  createdAt: Date,
  updatedAt: Date
}
```

## Core Algorithms

### 1. Parking Spot Allocation Algorithm

**Algorithm Type:** Greedy with Priority Queue

**Steps:**
1. Determine required spot size based on vehicle type
2. Get compatible spot sizes (required size or larger)
3. Search for available spots in priority order:
   - Exact size match first
   - Then larger sizes
   - Sort by floor (ascending) and spot number (ascending)
4. Atomically update spot status using `findOneAndUpdate` within transaction
5. Return allocated spot or null if none available

**Concurrency Handling:**
- Uses MongoDB transactions (sessions)
- Atomic `findOneAndUpdate` operation prevents race conditions
- Multiple concurrent requests won't allocate the same spot

**Time Complexity:** O(n) where n is number of spots
**Space Complexity:** O(1)

### 2. Fee Calculation Algorithm

**Fee Structure:**
- Base Rate: Applied immediately on entry
- Hourly Rate: Charged for each hour (partial hours rounded up)
- Daily Maximum: Cap applied per 24-hour period

**Calculation Steps:**
1. Calculate duration in milliseconds
2. Convert to hours (rounded up)
3. Calculate days and remaining hours
4. Apply fee structure:
   - Base rate always added
   - For multiple days: `base + (days * dailyRate) + (remainingHours * hourlyRate)`
   - For single day: `base + min(hours * hourlyRate, dailyMax)`
5. Round to 2 decimal places

**Example:**
- Car parked for 25 hours:
  - Base: $10
  - Day 1 (24 hours): min(24 * $5, $50) = $50
  - Day 2 (1 hour): $5
  - Total: $10 + $50 + $5 = $65

**Time Complexity:** O(1)
**Space Complexity:** O(1)

## Concurrency Handling

### Transaction Strategy

The system uses MongoDB transactions with sessions to ensure:

1. **Atomic Operations:**
   - Check-in: Allocate spot + Create transaction (atomic)
   - Check-out: Calculate fee + Update transaction + Release spot (atomic)

2. **Race Condition Prevention:**
   - `findOneAndUpdate` with session prevents double allocation
   - Transaction isolation ensures consistent state

3. **Optimistic Locking:**
   - Status checks before operations
   - Session-based updates ensure no lost updates

### Check-In Flow
```
1. Start Transaction
2. Check for active session (prevent duplicate check-in)
3. Allocate spot atomically
4. Create transaction record
5. Update spot with vehicle reference
6. Commit Transaction
```

### Check-Out Flow
```
1. Start Transaction
2. Find active transaction
3. Calculate fee
4. Update transaction (set exit time, fee, status)
5. Release spot atomically
6. Commit Transaction
```

## API Design

### RESTful Endpoints

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|--------------|
| POST | `/api/parking/check-in` | Check in vehicle | `{ licensePlate, vehicleType }` |
| POST | `/api/parking/check-out` | Check out vehicle | `{ licensePlate }` |
| GET | `/api/parking/status/:licensePlate` | Get vehicle status | - |
| GET | `/api/parking/active` | Get all active parkings | - |
| GET | `/api/parking/history/:licensePlate` | Get vehicle history | - |
| GET | `/api/parking/availability` | Get availability stats | - |
| GET | `/health` | Health check | - |

### Error Handling

- **400 Bad Request:** Missing/invalid parameters
- **404 Not Found:** Resource not found
- **409 Conflict:** Duplicate check-in
- **503 Service Unavailable:** No spots available
- **500 Internal Server Error:** Server errors

## Scalability Considerations

### Current Design
- Single MongoDB instance
- In-memory availability calculation
- Synchronous operations

### Potential Optimizations

1. **Caching:**
   - Redis for availability stats
   - Cache frequently accessed spots

2. **Sharding:**
   - Shard by floor or geographical location
   - Partition transactions by date

3. **Load Balancing:**
   - Multiple API instances
   - Session affinity for transactions

4. **Async Processing:**
   - Queue system for fee calculations
   - Background jobs for analytics

5. **Database Optimization:**
   - Read replicas for availability queries
   - Aggregation pipelines for stats

## Security Considerations

### Current Implementation
- Basic input validation
- License plate normalization (uppercase)
- Type checking for vehicle types

### Recommended Enhancements
- Authentication/Authorization
- Rate limiting
- Input sanitization
- SQL injection prevention (MongoDB helps)
- API key management
- Audit logging

## Monitoring & Observability

### Recommended Metrics
- Check-in/Check-out rates
- Average parking duration
- Spot utilization by size
- Fee revenue
- Error rates
- Transaction processing time

### Logging
- Entry/exit events
- Fee calculations
- Allocation failures
- Transaction errors

## Testing Strategy

### Unit Tests
- Fee calculation logic
- Spot allocation algorithm
- Vehicle type compatibility

### Integration Tests
- Database operations
- Transaction handling
- Concurrent operations

### Load Tests
- Concurrent check-ins
- High-volume check-outs
- Availability query performance

## Future Enhancements

1. **Reservation System:**
   - Pre-book spots
   - Time-based reservations
   - Reservation expiry

2. **Payment Integration:**
   - Multiple payment methods
   - Payment status tracking
   - Refund processing

3. **Notifications:**
   - Entry/exit notifications
   - Fee reminders
   - Availability alerts

4. **Analytics:**
   - Peak hours analysis
   - Revenue reports
   - Utilization trends

5. **Multi-tenant Support:**
   - Multiple parking lots
   - Lot-specific configurations
   - Centralized management


