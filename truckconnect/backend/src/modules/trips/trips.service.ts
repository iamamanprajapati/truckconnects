import prisma from '../../config/database';
import { AppError } from '../../middleware/errorHandler';
import { z } from 'zod';
import { roadDistanceKm } from '../../utils/distance';

export const createTripSchema = z.object({
  truckId: z.string().cuid(),
  fromCity: z.string().min(2),
  fromState: z.string().min(2),
  fromLat: z.number(),
  fromLng: z.number(),
  toCity: z.string().min(2),
  toState: z.string().min(2),
  toLat: z.number(),
  toLng: z.number(),
  departureDate: z.string().or(z.date()),
  estimatedArrival: z.string().or(z.date()),
  availableCapacity: z.number().positive(),
  totalCapacity: z.number().positive(),
  pricePerTon: z.number().positive(),
  totalPrice: z.number().positive().optional(),
});

export const updateTripSchema = createTripSchema.partial().omit({ truckId: true });

export const searchSchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
  date: z.string().optional(),
  truckType: z.string().optional(),
  minCapacity: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  sort: z.enum(['price', 'date', 'rating']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export async function searchTrips(filters: z.infer<typeof searchSchema>) {
  const where: any = {
    status: { in: ['AVAILABLE', 'PARTIALLY_BOOKED'] },
    departureDate: { gte: new Date() },
  };
  if (filters.from)
    where.fromCity = { contains: filters.from, mode: 'insensitive' };
  if (filters.to)
    where.toCity = { contains: filters.to, mode: 'insensitive' };
  if (filters.date) {
    const d = new Date(filters.date);
    const dEnd = new Date(d);
    dEnd.setDate(dEnd.getDate() + 1);
    where.departureDate = { gte: d, lt: dEnd };
  }
  if (filters.minCapacity) where.availableCapacity = { gte: filters.minCapacity };
  if (filters.maxPrice) where.pricePerTon = { lte: filters.maxPrice };
  if (filters.truckType) {
    where.truck = { truckType: filters.truckType };
  }

  const orderBy: any =
    filters.sort === 'price'
      ? { pricePerTon: 'asc' }
      : filters.sort === 'rating'
        ? { owner: { averageRating: 'desc' } }
        : { departureDate: 'asc' };

  const [items, total] = await Promise.all([
    prisma.trip.findMany({
      where,
      orderBy,
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit,
      include: {
        truck: true,
        owner: {
          select: {
            id: true,
            name: true,
            profilePhoto: true,
            averageRating: true,
            totalRatings: true,
            isVerified: true,
          },
        },
      },
    }),
    prisma.trip.count({ where }),
  ]);

  return {
    items,
    total,
    page: filters.page,
    limit: filters.limit,
    totalPages: Math.ceil(total / filters.limit),
  };
}

export async function createTrip(ownerId: string, data: z.infer<typeof createTripSchema>) {
  const truck = await prisma.truck.findUnique({ where: { id: data.truckId } });
  if (!truck) throw new AppError('Truck not found', 404);
  if (truck.ownerId !== ownerId) throw new AppError('Not your truck', 403);

  const distanceKm = roadDistanceKm(data.fromLat, data.fromLng, data.toLat, data.toLng);
  return prisma.trip.create({
    data: {
      truckId: data.truckId,
      ownerId,
      fromCity: data.fromCity,
      fromState: data.fromState,
      fromLat: data.fromLat,
      fromLng: data.fromLng,
      toCity: data.toCity,
      toState: data.toState,
      toLat: data.toLat,
      toLng: data.toLng,
      distanceKm,
      departureDate: new Date(data.departureDate),
      estimatedArrival: new Date(data.estimatedArrival),
      availableCapacity: data.availableCapacity,
      totalCapacity: data.totalCapacity,
      pricePerTon: data.pricePerTon,
      totalPrice: data.totalPrice,
    },
    include: { truck: true },
  });
}

export async function listMyTrips(ownerId: string) {
  return prisma.trip.findMany({
    where: { ownerId },
    orderBy: { departureDate: 'desc' },
    include: {
      truck: true,
      _count: { select: { bookings: true } },
    },
  });
}

export async function getTrip(tripId: string) {
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    include: {
      truck: true,
      owner: {
        select: {
          id: true,
          name: true,
          phone: true,
          profilePhoto: true,
          averageRating: true,
          totalRatings: true,
          isVerified: true,
          city: true,
        },
      },
      bookings: {
        include: {
          sender: { select: { id: true, name: true, profilePhoto: true } },
        },
      },
    },
  });
  if (!trip) throw new AppError('Trip not found', 404);
  return trip;
}

export async function updateTrip(
  ownerId: string,
  tripId: string,
  data: z.infer<typeof updateTripSchema>
) {
  const trip = await prisma.trip.findUnique({ where: { id: tripId } });
  if (!trip) throw new AppError('Trip not found', 404);
  if (trip.ownerId !== ownerId) throw new AppError('Not your trip', 403);
  const updateData: any = { ...data };
  if (data.departureDate) updateData.departureDate = new Date(data.departureDate);
  if (data.estimatedArrival) updateData.estimatedArrival = new Date(data.estimatedArrival);
  return prisma.trip.update({ where: { id: tripId }, data: updateData });
}

export async function cancelTrip(ownerId: string, tripId: string) {
  const trip = await prisma.trip.findUnique({ where: { id: tripId } });
  if (!trip) throw new AppError('Trip not found', 404);
  if (trip.ownerId !== ownerId) throw new AppError('Not your trip', 403);
  return prisma.trip.update({
    where: { id: tripId },
    data: { status: 'CANCELLED' },
  });
}

export async function getTripBookings(ownerId: string, tripId: string) {
  const trip = await prisma.trip.findUnique({ where: { id: tripId } });
  if (!trip) throw new AppError('Trip not found', 404);
  if (trip.ownerId !== ownerId) throw new AppError('Not your trip', 403);
  return prisma.booking.findMany({
    where: { tripId },
    orderBy: { createdAt: 'desc' },
    include: {
      sender: {
        select: { id: true, name: true, phone: true, profilePhoto: true, averageRating: true },
      },
    },
  });
}
