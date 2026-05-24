import prisma from '../../config/database';
import { AppError } from '../../middleware/errorHandler';
import { z } from 'zod';
import { notifyUser } from '../notifications/notifications.service';

export const createBookingSchema = z.object({
  tripId: z.string().cuid(),
  pickupCity: z.string().min(2),
  dropCity: z.string().min(2),
  cargoWeight: z.number().positive(),
  cargoType: z.string().min(2),
  cargoDescription: z.string().optional(),
  specialInstructions: z.string().optional(),
});

const ADVANCE_PERCENT = 0.25; // 25% advance

export async function createBooking(senderId: string, data: z.infer<typeof createBookingSchema>) {
  const trip = await prisma.trip.findUnique({
    where: { id: data.tripId },
    include: { owner: true },
  });
  if (!trip) throw new AppError('Trip not found', 404);
  if (!['AVAILABLE', 'PARTIALLY_BOOKED'].includes(trip.status))
    throw new AppError('Trip is no longer available for booking', 400);
  if (trip.availableCapacity < data.cargoWeight)
    throw new AppError(
      `Only ${trip.availableCapacity} tons remaining (you requested ${data.cargoWeight})`,
      400
    );

  const agreedPrice = trip.pricePerTon * data.cargoWeight;
  const advanceAmount = Math.round(agreedPrice * ADVANCE_PERCENT);

  const booking = await prisma.booking.create({
    data: {
      tripId: data.tripId,
      senderId,
      pickupCity: data.pickupCity,
      dropCity: data.dropCity,
      cargoWeight: data.cargoWeight,
      cargoType: data.cargoType,
      cargoDescription: data.cargoDescription,
      specialInstructions: data.specialInstructions,
      agreedPrice,
      advanceAmount,
      status: 'PENDING',
    },
    include: {
      trip: { include: { truck: true } },
      sender: { select: { id: true, name: true, phone: true } },
    },
  });

  await notifyUser(trip.ownerId, {
    title: 'New Booking Request',
    titleHindi: 'नई बुकिंग रिक्वेस्ट',
    message: `${booking.sender.name} wants to book ${data.cargoWeight} tons on your ${trip.fromCity} → ${trip.toCity} trip`,
    messageHindi: `${booking.sender.name} ने ${data.cargoWeight} टन माल बुक करना चाहा है आपकी ${trip.fromCity} → ${trip.toCity} यात्रा पर`,
    type: 'booking_request',
    data: { bookingId: booking.id, tripId: trip.id },
  });

  return booking;
}

export async function myBookings(senderId: string) {
  return prisma.booking.findMany({
    where: { senderId },
    orderBy: { createdAt: 'desc' },
    include: {
      trip: {
        include: {
          truck: true,
          owner: { select: { id: true, name: true, phone: true, profilePhoto: true, averageRating: true } },
        },
      },
    },
  });
}

export async function getBooking(bookingId: string, userId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      trip: { include: { truck: true, owner: true } },
      sender: { select: { id: true, name: true, phone: true, profilePhoto: true } },
      payment: true,
      review: true,
    },
  });
  if (!booking) throw new AppError('Booking not found', 404);
  // Only sender or trip owner can view
  if (booking.senderId !== userId && booking.trip.ownerId !== userId)
    throw new AppError('Forbidden', 403);
  return booking;
}

export async function acceptBooking(ownerId: string, bookingId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { trip: true },
  });
  if (!booking) throw new AppError('Booking not found', 404);
  if (booking.trip.ownerId !== ownerId) throw new AppError('Not your trip', 403);
  if (booking.status !== 'PENDING')
    throw new AppError(`Booking is already ${booking.status}`, 400);
  if (booking.trip.availableCapacity < booking.cargoWeight)
    throw new AppError('Not enough capacity available anymore', 400);

  const [updated] = await prisma.$transaction([
    prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'CONFIRMED' },
    }),
    prisma.trip.update({
      where: { id: booking.tripId },
      data: {
        availableCapacity: { decrement: booking.cargoWeight },
        status:
          booking.trip.availableCapacity - booking.cargoWeight <= 0
            ? 'FULLY_BOOKED'
            : 'PARTIALLY_BOOKED',
      },
    }),
  ]);

  await notifyUser(booking.senderId, {
    title: 'Booking Accepted',
    titleHindi: 'बुकिंग स्वीकार',
    message: `Your booking on ${booking.trip.fromCity} → ${booking.trip.toCity} was accepted. Please pay the advance to confirm.`,
    messageHindi: `आपकी ${booking.trip.fromCity} → ${booking.trip.toCity} बुकिंग स्वीकार हुई। कृपया एडवांस का भुगतान करें।`,
    type: 'booking_accepted',
    data: { bookingId: booking.id, advanceAmount: booking.advanceAmount },
  });

  return updated;
}

export async function rejectBooking(ownerId: string, bookingId: string, reason?: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { trip: true },
  });
  if (!booking) throw new AppError('Booking not found', 404);
  if (booking.trip.ownerId !== ownerId) throw new AppError('Not your trip', 403);
  if (booking.status !== 'PENDING')
    throw new AppError(`Booking is already ${booking.status}`, 400);

  const updated = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: 'CANCELLED' },
  });

  await notifyUser(booking.senderId, {
    title: 'Booking Rejected',
    titleHindi: 'बुकिंग अस्वीकृत',
    message: `Your booking on ${booking.trip.fromCity} → ${booking.trip.toCity} was rejected. ${reason || ''}`,
    messageHindi: `आपकी ${booking.trip.fromCity} → ${booking.trip.toCity} बुकिंग अस्वीकृत हुई। ${reason || ''}`,
    type: 'booking_rejected',
    data: { bookingId: booking.id },
  });

  return updated;
}

export async function cancelBooking(userId: string, bookingId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { trip: true },
  });
  if (!booking) throw new AppError('Booking not found', 404);
  if (booking.senderId !== userId && booking.trip.ownerId !== userId)
    throw new AppError('Forbidden', 403);
  if (['DELIVERED', 'CANCELLED'].includes(booking.status))
    throw new AppError(`Cannot cancel — already ${booking.status}`, 400);

  // Return capacity to trip if it was confirmed
  if (['CONFIRMED', 'ADVANCE_PAID'].includes(booking.status)) {
    await prisma.trip.update({
      where: { id: booking.tripId },
      data: {
        availableCapacity: { increment: booking.cargoWeight },
        status: 'PARTIALLY_BOOKED',
      },
    });
  }

  const updated = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: 'CANCELLED' },
  });

  const otherUserId = userId === booking.senderId ? booking.trip.ownerId : booking.senderId;
  await notifyUser(otherUserId, {
    title: 'Booking Cancelled',
    titleHindi: 'बुकिंग रद्द',
    message: `Booking on ${booking.trip.fromCity} → ${booking.trip.toCity} was cancelled.`,
    messageHindi: `${booking.trip.fromCity} → ${booking.trip.toCity} पर बुकिंग रद्द कर दी गई।`,
    type: 'booking_cancelled',
    data: { bookingId: booking.id },
  });

  return updated;
}

export async function markDelivered(ownerId: string, bookingId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { trip: true },
  });
  if (!booking) throw new AppError('Booking not found', 404);
  if (booking.trip.ownerId !== ownerId) throw new AppError('Not your trip', 403);
  if (booking.status === 'DELIVERED')
    throw new AppError('Already delivered', 400);

  const updated = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: 'DELIVERED', paymentStatus: 'FULLY_PAID' },
  });

  await notifyUser(booking.senderId, {
    title: 'Delivered ✓',
    titleHindi: 'डिलीवर हो गया ✓',
    message: `Your cargo has been delivered to ${booking.dropCity}. Please rate the driver.`,
    messageHindi: `आपका माल ${booking.dropCity} पहुंच गया। कृपया ड्राइवर को रेटिंग दें।`,
    type: 'delivered',
    data: { bookingId: booking.id },
  });

  return updated;
}

export async function rateBooking(
  reviewerId: string,
  bookingId: string,
  rating: number,
  comment?: string
) {
  if (rating < 1 || rating > 5) throw new AppError('Rating must be 1-5', 400);
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { trip: true },
  });
  if (!booking) throw new AppError('Booking not found', 404);
  if (booking.status !== 'DELIVERED')
    throw new AppError('Can only rate after delivery', 400);

  const existing = await prisma.review.findUnique({ where: { bookingId } });
  if (existing) throw new AppError('Already reviewed', 400);

  // Determine reviewer/reviewee
  let revieweeId: string;
  if (booking.senderId === reviewerId) {
    revieweeId = booking.trip.ownerId;
  } else if (booking.trip.ownerId === reviewerId) {
    revieweeId = booking.senderId;
  } else {
    throw new AppError('Not part of this booking', 403);
  }

  const review = await prisma.review.create({
    data: { bookingId, reviewerId, revieweeId, rating, comment },
  });

  // Update reviewee's average rating
  const stats = await prisma.review.aggregate({
    where: { revieweeId },
    _avg: { rating: true },
    _count: true,
  });
  await prisma.user.update({
    where: { id: revieweeId },
    data: {
      averageRating: stats._avg.rating || 0,
      totalRatings: stats._count,
    },
  });

  return review;
}
