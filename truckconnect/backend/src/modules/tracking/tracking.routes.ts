import { Router } from 'express';
import { authenticate, optionalAuth } from '../../middleware/auth';
import { requireRole } from '../../middleware/roleCheck';
import {
  start,
  update,
  stop,
  live,
  route,
  publicTrack,
} from './tracking.controller';

const router = Router();

router.post('/start/:tripId', authenticate, requireRole('TRUCK_OWNER'), start);
router.post('/update/:tripId', authenticate, requireRole('TRUCK_OWNER'), update);
router.post('/stop/:tripId', authenticate, requireRole('TRUCK_OWNER'), stop);
router.get('/live/:tripId', optionalAuth, live);
router.get('/route/:tripId', optionalAuth, route);
router.get('/public/:trackingCode', publicTrack);

export default router;
