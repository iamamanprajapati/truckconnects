import prisma from '../../config/database';
import { AppError } from '../../middleware/errorHandler';
import { reverseGeocode } from '../../utils/geocode';
import { haversineKm, estimateEtaMinutes } from '../../utils/distance';
import { notifyUser } from '../notifications/notifications.service';

export async function startTrip(ownerId: string, tripId: string) {
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    include: { bookings: true },
  });
  if (!trip) throw new AppError('Trip not found', 404);
  if (trip.ownerId !== ownerId) throw new AppError('Not your trip', 403);

  await prisma.trip.update({
    where: { id: tripId },
    data: { status: 'IN_TRANSIT' },
  });
  await prisma.booking.updateMany({
    where: { tripId, status: { in: ['CONFIRMED', 'ADVANCE_PAID'] } },
    data: { status: 'IN_TRANSIT' },
  });

  // Notify all senders with active bookings
  for (const b of trip.bookings) {
    if (['CONFIRMED', 'ADVANCE_PAID', 'IN_TRANSIT'].includes(b.status)) {
      await notifyUser(b.senderId, {
        title: 'Trip Started — Cargo is on the way!',
        titleHindi: 'यात्रा शुरू — आपका माल रास्ते में है!',
        message: `Your cargo from ${trip.fromCity} to ${trip.toCity} has started its journey.`,
        messageHindi: `${trip.fromCity} से ${trip.toCity} के लिए आपका माल अब रास्ते में है।`,
        type: 'trip_started',
        data: { tripId, bookingId: b.id, trackingCode: trip.trackingCode },
      });
    }
  }

  return { tripId, status: 'IN_TRANSIT' };
}

export async function updateLocation(
  ownerId: string,
  tripId: string,
  data: { lat: number; lng: number; speedKmh?: number }
) {
  const trip = await prisma.trip.findUnique({ where: { id: tripId } });
  if (!trip) throw new AppError('Trip not found', 404);
  if (trip.ownerId !== ownerId) throw new AppError('Not your trip', 403);

  // Reverse geocode best-effort (async; do not await reverseGeocode synchronously)
  const address = await reverseGeocode(data.lat, data.lng);

  // Halt detection: check last 4 locations within ~1 hour
  const recent = await prisma.location.findMany({
    where: { tripId },
    orderBy: { timestamp: 'desc' },
    take: 4,
  });
  let isHalted = false;
  if (recent.length >= 3) {
    const oldest = recent[recent.length - 1];
    const ageMin = (Date.now() - oldest.timestamp.getTime()) / 60000;
    if (ageMin > 60) {
      const movement = recent.reduce((sum, loc) => {
        const d = haversineKm(loc.latitude, loc.longitude, data.lat, data.lng);
        return Math.max(sum, d);
      }, 0);
      if (movement < 2) isHalted = true;
    }
  }

  const location = await prisma.location.create({
    data: {
      tripId,
      latitude: data.lat,
      longitude: data.lng,
      speedKmh: data.speedKmh ?? 0,
      address,
      isHalted,
    },
  });

  // ETA estimate based on remaining distance
  const remainingKm = haversineKm(data.lat, data.lng, trip.toLat, trip.toLng);
  const etaMinutes = estimateEtaMinutes(remainingKm);

  return { location, etaMinutes, distanceRemainingKm: Math.round(remainingKm), isHalted };
}

export async function stopTrip(ownerId: string, tripId: string) {
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    include: { bookings: true },
  });
  if (!trip) throw new AppError('Trip not found', 404);
  if (trip.ownerId !== ownerId) throw new AppError('Not your trip', 403);

  await prisma.trip.update({
    where: { id: tripId },
    data: { status: 'COMPLETED' },
  });
  await prisma.booking.updateMany({
    where: { tripId, status: 'IN_TRANSIT' },
    data: { status: 'DELIVERED', paymentStatus: 'FULLY_PAID' },
  });

  for (const b of trip.bookings) {
    if (b.status === 'IN_TRANSIT') {
      await notifyUser(b.senderId, {
        title: 'Cargo Delivered ✓',
        titleHindi: 'माल पहुंच गया ✓',
        message: `Your cargo has been delivered to ${b.dropCity}. Please rate.`,
        messageHindi: `आपका माल ${b.dropCity} पहुंच गया। कृपया रेटिंग दें।`,
        type: 'delivered',
        data: { tripId, bookingId: b.id },
      });
    }
  }

  return { tripId, status: 'COMPLETED' };
}

export async function getLive(tripId: string) {
  const location = await prisma.location.findFirst({
    where: { tripId },
    orderBy: { timestamp: 'desc' },
  });
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    include: {
      truck: true,
      owner: { select: { id: true, name: true, phone: true, profilePhoto: true } },
    },
  });
  if (!trip) throw new AppError('Trip not found', 404);

  let etaMinutes: number | null = null;
  let distanceRemainingKm: number | null = null;
  if (location) {
    distanceRemainingKm = Math.round(
      haversineKm(location.latitude, location.longitude, trip.toLat, trip.toLng)
    );
    etaMinutes = estimateEtaMinutes(distanceRemainingKm);
  }

  return { trip, location, etaMinutes, distanceRemainingKm };
}

export async function getRoute(tripId: string) {
  return prisma.location.findMany({
    where: { tripId },
    orderBy: { timestamp: 'asc' },
  });
}

export async function getPublicTracking(trackingCode: string) {
  const trip = await prisma.trip.findUnique({
    where: { trackingCode },
    include: {
      truck: { select: { truckNumber: true, truckType: true } },
      owner: { select: { name: true } },
    },
  });
  if (!trip) throw new AppError('Tracking code invalid', 404);
  const location = await prisma.location.findFirst({
    where: { tripId: trip.id },
    orderBy: { timestamp: 'desc' },
  });
  const route = await prisma.location.findMany({
    where: { tripId: trip.id },
    orderBy: { timestamp: 'asc' },
    take: 200,
  });

  let etaMinutes: number | null = null;
  let distanceRemainingKm: number | null = null;
  if (location) {
    distanceRemainingKm = Math.round(
      haversineKm(location.latitude, location.longitude, trip.toLat, trip.toLng)
    );
    etaMinutes = estimateEtaMinutes(distanceRemainingKm);
  }

  return {
    trip: {
      fromCity: trip.fromCity,
      toCity: trip.toCity,
      fromLat: trip.fromLat,
      fromLng: trip.fromLng,
      toLat: trip.toLat,
      toLng: trip.toLng,
      status: trip.status,
      truckNumber: trip.truck.truckNumber,
      truckType: trip.truck.truckType,
      driverName: trip.owner.name,
      departureDate: trip.departureDate,
      estimatedArrival: trip.estimatedArrival,
    },
    location,
    route,
    etaMinutes,
    distanceRemainingKm,
  };
}
