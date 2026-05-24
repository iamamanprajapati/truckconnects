import { Router } from 'express';
import { authenticate, optionalAuth } from '../../middleware/auth';
import { requireRole } from '../../middleware/roleCheck';
import { validate } from '../../middleware/validate';
import {
  createTripSchema,
  updateTripSchema,
  searchSchema,
} from './trips.service';
import {
  search,
  postTrip,
  myTrips,
  tripDetail,
  putTrip,
  delTrip,
  tripBookings,
} from './trips.controller';

const router = Router();

router.get('/', validate(searchSchema, 'query'), search);
router.post(
  '/',
  authenticate,
  requireRole('TRUCK_OWNER'),
  validate(createTripSchema),
  postTrip
);
router.get('/my', authenticate, requireRole('TRUCK_OWNER', 'ADMIN'), myTrips);
router.get('/:tripId', optionalAuth, tripDetail);
router.put(
  '/:tripId',
  authenticate,
  requireRole('TRUCK_OWNER'),
  validate(updateTripSchema),
  putTrip
);
router.delete('/:tripId', authenticate, requireRole('TRUCK_OWNER'), delTrip);
router.get(
  '/:tripId/bookings',
  authenticate,
  requireRole('TRUCK_OWNER', 'ADMIN'),
  tripBookings
);

export default router;
