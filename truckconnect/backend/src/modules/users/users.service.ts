import prisma from '../../config/database';
import { AppError } from '../../middleware/errorHandler';

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { trucks: true },
  });
  if (!user) throw new AppError('User not found', 404);
  return user;
}

export async function updateMe(
  userId: string,
  data: { name?: string; city?: string; email?: string; profilePhoto?: string }
) {
  return prisma.user.update({
    where: { id: userId },
    data,
  });
}

export async function getPublicProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      city: true,
      profilePhoto: true,
      role: true,
      isVerified: true,
      averageRating: true,
      totalRatings: true,
      createdAt: true,
      reviewsReceived: {
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          reviewer: { select: { id: true, name: true, profilePhoto: true } },
        },
      },
      trucks: {
        select: {
          id: true,
          truckNumber: true,
          truckType: true,
          capacityTons: true,
          photoUrl: true,
          isVerified: true,
        },
      },
    },
  });
  if (!user) throw new AppError('User not found', 404);
  return user;
}
