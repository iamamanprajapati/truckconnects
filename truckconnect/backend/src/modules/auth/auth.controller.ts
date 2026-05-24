import { Request, Response, NextFunction } from 'express';
import {
  sendOtpService,
  verifyOtpService,
  refreshTokenService,
} from './auth.service';

export async function sendOtp(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await sendOtpService(req.body.phone);
    res.json({
      ...result,
      message: 'OTP sent successfully',
      devOtp: process.env.NODE_ENV !== 'production' ? '123456' : undefined,
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyOtpCtrl(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const result = await verifyOtpService(req.body);
    res.cookie('token', result.accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function refreshToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const result = await refreshTokenService(req.body.refreshToken);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie('token');
  res.json({ message: 'Logged out' });
}
