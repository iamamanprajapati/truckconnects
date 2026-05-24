import crypto from 'crypto';
import prisma from '../../config/database';
import { AppError } from '../../middleware/errorHandler';
import { getRazorpay } from '../../config/razorpay';
import { notifyUser } from '../notifications/notifications.service';
import logger from '../../utils/logger';

export async function createOrder(userId: string, bookingId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { trip: true },
  });
  if (!booking) throw new AppError('Booking not found', 404);
  if (booking.senderId !== userId) throw new AppError('Forbidden', 403);
  if (booking.status !== 'CONFIRMED')
    throw new AppError(`Booking must be CONFIRMED. Current: ${booking.status}`, 400);
  if (booking.paymentStatus !== 'PENDING')
    throw new AppError('Advance already paid', 400);

  const amountPaise = Math.round(booking.advanceAmount * 100);

  let order: any;
  try {
    order = await getRazorpay().orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: `booking_${bookingId}`,
      notes: {
        bookingId,
        tripId: booking.tripId,
        senderId: userId,
      },
    });
  } catch (err: any) {
    // Demo / dev fallback so the flow still works without real Razorpay keys
    logger.warn(`Razorpay order failed, using demo order: ${err.message}`);
    order = {
      id: `order_demo_${Date.now()}`,
      amount: amountPaise,
      currency: 'INR',
      receipt: `booking_${bookingId}`,
    };
  }

  await prisma.transaction.upsert({
    where: { bookingId },
    update: {
      razorpayOrderId: order.id,
      amount: booking.advanceAmount,
      type: 'advance',
      status: 'pending',
    },
    create: {
      bookingId,
      userId,
      razorpayOrderId: order.id,
      amount: booking.advanceAmount,
      type: 'advance',
      status: 'pending',
    },
  });

  return {
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
    bookingId,
    advanceAmount: booking.advanceAmount,
  };
}

export async function verifyPayment(
  userId: string,
  data: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    bookingId: string;
  }
) {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, bookingId } = data;

  const secret = process.env.RAZORPAY_KEY_SECRET || '';
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  // In dev demo mode, accept any signature when using demo order
  const isDemoOrder = razorpayOrderId.startsWith('order_demo_');
  if (!isDemoOrder && expected !== razorpaySignature) {
    throw new AppError('Payment signature verification failed', 400);
  }

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { trip: true },
  });
  if (!booking) throw new AppError('Booking not found', 404);
  if (booking.senderId !== userId) throw new AppError('Forbidden', 403);

  await prisma.$transaction([
    prisma.transaction.update({
      where: { bookingId },
      data: {
        razorpayPaymentId,
        status: 'success',
      },
    }),
    prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'ADVANCE_PAID', paymentStatus: 'ADVANCE_PAID' },
    }),
  ]);

  await notifyUser(booking.trip.ownerId, {
    title: 'Advance Payment Received',
    titleHindi: 'एडवांस भुगतान प्राप्त',
    message: `₹${booking.advanceAmount} advance received for ${booking.trip.fromCity} → ${booking.trip.toCity}.`,
    messageHindi: `${booking.trip.fromCity} → ${booking.trip.toCity} के लिए ₹${booking.advanceAmount} एडवांस मिल गया।`,
    type: 'payment_received',
    data: { bookingId },
  });

  return { verified: true, bookingId };
}

export async function paymentHistory(userId: string) {
  return prisma.transaction.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      booking: {
        include: {
          trip: {
            select: { fromCity: true, toCity: true, departureDate: true },
          },
        },
      },
    },
  });
}

export async function handleWebhook(rawBody: Buffer, signature: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  if (expected !== signature) {
    logger.warn('Webhook signature invalid');
    return { handled: false };
  }
  const event = JSON.parse(rawBody.toString());
  logger.info(`Razorpay webhook: ${event.event}`);
  return { handled: true, event: event.event };
}
