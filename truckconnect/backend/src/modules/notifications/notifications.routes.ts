import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import {
  listCtrl,
  readCtrl,
  readAllCtrl,
  unreadCountCtrl,
} from './notifications.controller';

const router = Router();
router.use(authenticate);

router.get('/', listCtrl);
router.get('/unread-count', unreadCountCtrl);
router.put('/read-all', readAllCtrl);
router.put('/:id/read', readCtrl);

export default router;
