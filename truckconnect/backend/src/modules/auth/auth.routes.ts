import { Router } from 'express';
import { sendOtp, verifyOtpCtrl, refreshToken, logout } from './auth.controller';
import { validate } from '../../middleware/validate';
import { otpLimiter, authLimiter } from '../../middleware/rateLimiter';
import { sendOtpSchema, verifyOtpSchema, refreshSchema } from './auth.schema';

const router = Router();

router.post('/send-otp', otpLimiter, validate(sendOtpSchema), sendOtp);
router.post('/verify-otp', authLimiter, validate(verifyOtpSchema), verifyOtpCtrl);
router.post('/refresh-token', validate(refreshSchema), refreshToken);
router.post('/logout', logout);

export default router;
