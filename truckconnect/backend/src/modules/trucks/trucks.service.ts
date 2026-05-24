import prisma from '../../config/database';
import { AppError } from '../../middleware/errorHandler';
import { z } from 'zod';

export const truckSchema = z.object({
  truckNumber: z
    .string()
    .min(6, 'Truck number too short')
    .transform((s) => s.toUpperCase().replace(/\s+/g, '')),
  truckType: z.enum(['FULL_TRUCK', 'MINI_TRUCK', 'CHHOTA_HAATHI', 'PICKUP', 'TEMPO']),
  capacityTons: z.number().positive('Capacity must be positive'),
  bodyType: z.string().min(1),
  photoUrl: z.string().optional(),
});

export const truckUpdateSchema = truckSchema.partial();

export async function listMyTrucks(ownerId: string) {
  return prisma.truck.findMany({
    where: { ownerId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function createTruck(ownerId: string, data: z.infer<typeof truckSchema>) {
  return prisma.truck.create({
    data: { ...data, ownerId },
  });
}

export async function updateTruck(
  ownerId: string,
  truckId: string,
  data: z.infer<typeof truckUpdateSchema>
) {
  const truck = await prisma.truck.findUnique({ where: { id: truckId } });
  if (!truck) throw new AppError('Truck not found', 404);
  if (truck.ownerId !== ownerId) throw new AppError('Not your truck', 403);
  return prisma.truck.update({ where: { id: truckId }, data });
}

export async function deleteTruck(ownerId: string, truckId: string) {
  const truck = await prisma.truck.findUnique({ where: { id: truckId } });
  if (!truck) throw new AppError('Truck not found', 404);
  if (truck.ownerId !== ownerId) throw new AppError('Not your truck', 403);
  await prisma.truck.delete({ where: { id: truckId } });
  return { deleted: true };
}

export async function attachDocs(
  ownerId: string,
  truckId: string,
  docs: { rcDocUrl?: string; insuranceDocUrl?: string }
) {
  const truck = await prisma.truck.findUnique({ where: { id: truckId } });
  if (!truck) throw new AppError('Truck not found', 404);
  if (truck.ownerId !== ownerId) throw new AppError('Not your truck', 403);
  return prisma.truck.update({ where: { id: truckId }, data: docs });
}
