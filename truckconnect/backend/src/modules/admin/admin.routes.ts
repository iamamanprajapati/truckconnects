import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/roleCheck';
import * as ctl from './admin.controller';

const router = Router();
router.use(authenticate, requireRole('ADMIN'));

router.get('/stats', ctl.stats);
router.get('/users', ctl.users);
router.put('/users/:id/verify', ctl.verify);
router.put('/users/:id/suspend', ctl.suspend);
router.get('/trips', ctl.trips);
router.get('/bookings', ctl.bookings);
router.get('/transactions', ctl.transactions);
router.get('/disputes', ctl.disputes);
router.put('/disputes/:id/resolve', ctl.resolveDispute);

export default router;
