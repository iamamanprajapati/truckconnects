import prisma from '../../config/database';
import { AppError } from '../../middleware/errorHandler';

export async function platformStats() {
  const [
    totalUsers,
    truckOwners,
    cargoSenders,
    totalTrucks,
    activeTrips,
    completedTrips,
    totalBookings,
    deliveredBookings,
    revenueAgg,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: 'TRUCK_OWNER' } }),
    prisma.user.count({ where: { role: 'CARGO_SENDER' } }),
    prisma.truck.count(),
    prisma.trip.count({
      where: { status: { in: ['AVAILABLE', 'PARTIALLY_BOOKED', 'IN_TRANSIT'] } },
    }),
    prisma.trip.count({ where: { status: 'COMPLETED' } }),
    prisma.booking.count(),
    prisma.booking.count({ where: { status: 'DELIVERED' } }),
    prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { status: 'success' },
    }),
  ]);

  return {
    totalUsers,
    truckOwners,
    cargoSenders,
    totalTrucks,
    activeTrips,
    completedTrips,
    totalBookings,
    deliveredBookings,
    totalRevenue: revenueAgg._sum.amount || 0,
  };
}

export async function allUsers(opts: { page?: number; limit?: number; role?: string }) {
  const page = opts.page || 1;
  const limit = Math.min(opts.limit || 20, 100);
  const where: any = {};
  if (opts.role) where.role = opts.role;
  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: { _count: { select: { trucks: true, trips: true, bookings: true } } },
    }),
    prisma.user.count({ where }),
  ]);
  return { items, total, page, limit };
}

export async function verifyUser(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError('User not found', 404);
  return prisma.user.update({
    where: { id: userId },
    data: { isVerified: true },
  });
}

export async function suspendUser(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError('User not found', 404);
  return prisma.user.update({
    where: { id: userId },
    data: { isActive: !user.isActive },
  });
}

export async function allTrips(opts: { page?: number; limit?: number; status?: string }) {
  const page = opts.page || 1;
  const limit = Math.min(opts.limit || 20, 100);
  const where: any = {};
  if (opts.status) where.status = opts.status;
  const [items, total] = await Promise.all([
    prisma.trip.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: { truck: true, owner: { select: { id: true, name: true, phone: true } } },
    }),
    prisma.trip.count({ where }),
  ]);
  return { items, total, page, limit };
}

export async function allBookings(opts: { page?: number; limit?: number; status?: string }) {
  const page = opts.page || 1;
  const limit = Math.min(opts.limit || 20, 100);
  const where: any = {};
  if (opts.status) where.status = opts.status;
  const [items, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        trip: { include: { truck: true, owner: { select: { id: true, name: true } } } },
        sender: { select: { id: true, name: true, phone: true } },
      },
    }),
    prisma.booking.count({ where }),
  ]);
  return { items, total, page, limit };
}

export async function allTransactions(opts: { page?: number; limit?: number }) {
  const page = opts.page || 1;
  const limit = Math.min(opts.limit || 20, 100);
  const [items, total] = await Promise.all([
    prisma.transaction.findMany({
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        user: { select: { id: true, name: true, phone: true } },
        booking: {
          include: {
            trip: { select: { fromCity: true, toCity: true } },
          },
        },
      },
    }),
    prisma.transaction.count(),
  ]);
  return { items, total, page, limit };
}

export async function disputes() {
  return prisma.booking.findMany({
    where: { status: 'DISPUTED' },
    include: {
      trip: { include: { owner: { select: { id: true, name: true, phone: true } } } },
      sender: { select: { id: true, name: true, phone: true } },
    },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function resolveDispute(bookingId: string, resolution: string) {
  return prisma.booking.update({
    where: { id: bookingId },
    data: {
      status: resolution === 'refund' ? 'CANCELLED' : 'DELIVERED',
    },
  });
}
