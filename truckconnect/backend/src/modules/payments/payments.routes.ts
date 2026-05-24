import { Router, raw } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/roleCheck';
import {
  createOrderCtrl,
  verifyCtrl,
  historyCtrl,
  webhookCtrl,
} from './payments.controller';

const router = Router();

router.post(
  '/create-order',
  authenticate,
  requireRole('CARGO_SENDER'),
  createOrderCtrl
);
router.post('/verify', authenticate, verifyCtrl);
router.get('/history', authenticate, historyCtrl);
router.post(
  '/webhook',
  raw({ type: 'application/json' }),
  (req, _res, next) => {
    (req as any).rawBody = req.body;
    next();
  },
  webhookCtrl
);

export default router;
