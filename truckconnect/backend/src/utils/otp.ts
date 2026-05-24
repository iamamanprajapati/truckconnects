import prisma from '../config/database';
import logger from './logger';

const OTP_EXPIRY_MIN = 10;
const MAX_ATTEMPTS = 3;

export function generateOtp(): string {
  // In dev, always 123456 for easy testing.
  // TODO: Use crypto.randomInt in production.
  if (process.env.NODE_ENV !== 'production') return '123456';
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function createOtp(phone: string): Promise<string> {
  // Invalidate previous OTPs for this phone
  await prisma.oTP.updateMany({
    where: { phone, isUsed: false },
    data: { isUsed: true },
  });

  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MIN * 60 * 1000);

  await prisma.oTP.create({
    data: { phone, otp, expiresAt },
  });

  // TODO: Replace with MSG91 API in production.
  logger.info(`[DEV OTP] Phone: ${phone} | OTP: ${otp}`);
  return otp;
}

export async function verifyOtp(phone: string, otp: string): Promise<boolean> {
  const record = await prisma.oTP.findFirst({
    where: { phone, isUsed: false },
    orderBy: { createdAt: 'desc' },
  });

  if (!record) return false;
  if (record.expiresAt < new Date()) return false;
  if (record.attempts >= MAX_ATTEMPTS) return false;

  if (record.otp !== otp) {
    await prisma.oTP.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
    });
    return false;
  }

  await prisma.oTP.update({
    where: { id: record.id },
    data: { isUsed: true },
  });
  return true;
}
