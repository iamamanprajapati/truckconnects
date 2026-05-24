import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/roleCheck';
import { validate } from '../../middleware/validate';
import { createBookingSchema } from './bookings.service';
import {
  post,
  mine,
  detail,
  accept,
  reject,
  cancel,
  deliver,
  rate,
} from './bookings.controller';

const router = Router();
router.use(authenticate);

router.post('/', requireRole('CARGO_SENDER'), validate(createBookingSchema), post);
router.get('/my', requireRole('CARGO_SENDER', 'TRUCK_OWNER', 'ADMIN'), mine);
router.get('/:bookingId', detail);
router.put('/:bookingId/accept', requireRole('TRUCK_OWNER'), accept);
router.put('/:bookingId/reject', requireRole('TRUCK_OWNER'), reject);
router.put('/:bookingId/cancel', cancel);
router.put('/:bookingId/deliver', requireRole('TRUCK_OWNER'), deliver);
router.post('/:bookingId/rate', rate);

export default router;
