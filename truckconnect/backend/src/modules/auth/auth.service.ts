import prisma from '../../config/database';
import { AppError } from '../../middleware/errorHandler';
import { createOtp, verifyOtp } from '../../utils/otp';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../../utils/jwt';
import { VerifyOtpInput } from './auth.schema';

export async function sendOtpService(phone: string): Promise<{ sent: boolean }> {
  await createOtp(phone);
  return { sent: true };
}

export async function verifyOtpService(input: VerifyOtpInput) {
  const { phone, otp, name, role, city, email } = input;

  const ok = await verifyOtp(phone, otp);
  if (!ok) throw new AppError('Invalid or expired OTP', 401);

  let user = await prisma.user.findUnique({ where: { phone } });

  if (!user) {
    if (!name || !role || !city) {
      throw new AppError(
        'New user — name, role and city are required for registration',
        400
      );
    }
    user = await prisma.user.create({
      data: {
        name,
        phone,
        role: role as any,
        city,
        email: email || null,
      },
    });
  }

  if (!user.isActive) {
    throw new AppError('Account is suspended. Please contact support.', 403);
  }

  const payload = { userId: user.id, role: user.role, phone: user.phone };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  return {
    user: {
      id: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email,
      role: user.role,
      city: user.city,
      profilePhoto: user.profilePhoto,
      isVerified: user.isVerified,
      averageRating: user.averageRating,
    },
    accessToken,
    refreshToken,
  };
}

export async function refreshTokenService(token: string) {
  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw new AppError('Invalid refresh token', 401);
  }
  const user = await prisma.user.findUnique({ where: { id: payload.userId } });
  if (!user || !user.isActive) throw new AppError('User not found or inactive', 401);
  const newPayload = { userId: user.id, role: user.role, phone: user.phone };
  return {
    accessToken: signAccessToken(newPayload),
    refreshToken: signRefreshToken(newPayload),
  };
}
