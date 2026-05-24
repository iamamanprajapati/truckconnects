import { z } from 'zod';

export const phoneRegex = /^[6-9]\d{9}$/;

export const sendOtpSchema = z.object({
  phone: z.string().regex(phoneRegex, 'Phone must be 10-digit Indian mobile number'),
});

export const verifyOtpSchema = z.object({
  phone: z.string().regex(phoneRegex, 'Phone must be 10-digit Indian mobile number'),
  otp: z.string().length(6, 'OTP must be 6 digits'),
  name: z.string().min(2).optional(),
  role: z.enum(['TRUCK_OWNER', 'CARGO_SENDER']).optional(),
  city: z.string().min(2).optional(),
  email: z.string().email().optional(),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});

export type SendOtpInput = z.infer<typeof sendOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
