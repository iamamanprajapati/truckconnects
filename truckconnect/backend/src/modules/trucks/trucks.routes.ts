import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/roleCheck';
import { validate } from '../../middleware/validate';
import { truckSchema, truckUpdateSchema } from './trucks.service';
import {
  getMyTrucks,
  postTruck,
  putTruck,
  delTruck,
  uploadDocs,
} from './trucks.controller';

const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(process.cwd(), 'uploads'),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const router = Router();

router.use(authenticate);

router.get('/my', requireRole('TRUCK_OWNER', 'ADMIN'), getMyTrucks);
router.post(
  '/',
  requireRole('TRUCK_OWNER'),
  validate(truckSchema),
  postTruck
);
router.put(
  '/:truckId',
  requireRole('TRUCK_OWNER'),
  validate(truckUpdateSchema),
  putTruck
);
router.post(
  '/:truckId/documents',
  requireRole('TRUCK_OWNER'),
  upload.fields([
    { name: 'rc', maxCount: 1 },
    { name: 'insurance', maxCount: 1 },
  ]),
  uploadDocs
);
router.delete('/:truckId', requireRole('TRUCK_OWNER'), delTruck);

export default router;
