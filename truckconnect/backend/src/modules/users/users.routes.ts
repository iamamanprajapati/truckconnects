import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { authenticate } from '../../middleware/auth';
import {
  getMeCtrl,
  updateMeCtrl,
  uploadProfilePhoto,
  getPublicProfileCtrl,
} from './users.controller';

const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(process.cwd(), 'uploads'),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!allowed.includes(file.mimetype)) return cb(new Error('Invalid file type'));
    cb(null, true);
  },
});

const router = Router();

router.get('/me', authenticate, getMeCtrl);
router.put('/me', authenticate, updateMeCtrl);
router.post('/me/photo', authenticate, upload.single('photo'), uploadProfilePhoto);
router.get('/:userId', getPublicProfileCtrl);

export default router;
