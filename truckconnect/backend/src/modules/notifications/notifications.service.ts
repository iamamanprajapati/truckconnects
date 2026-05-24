import prisma from '../../config/database';
import { getIO } from '../../config/socket';
import logger from '../../utils/logger';

export interface NotifyInput {
  title: string;
  titleHindi: string;
  message: string;
  messageHindi: string;
  type: string;
  data?: any;
}

export async function notifyUser(userId: string, input: NotifyInput) {
  const notif = await prisma.notification.create({
    data: {
      userId,
      title: input.title,
      titleHindi: input.titleHindi,
      message: input.message,
      messageHindi: input.messageHindi,
      type: input.type,
      data: input.data || undefined,
    },
  });

  try {
    getIO().of('/notifications').to(`user:${userId}`).emit('new_notification', notif);
  } catch (err: any) {
    logger.debug(`Socket emit failed: ${err.message}`);
  }
  return notif;
}

export async function listNotifications(
  userId: string,
  opts: { page?: number; limit?: number } = {}
) {
  const page = opts.page || 1;
  const limit = Math.min(opts.limit || 20, 100);
  const [items, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.notification.count({ where: { userId } }),
    prisma.notification.count({ where: { userId, isRead: false } }),
  ]);
  return { items, total, unreadCount, page, limit };
}

export async function markRead(userId: string, notifId: string) {
  await prisma.notification.updateMany({
    where: { id: notifId, userId },
    data: { isRead: true },
  });
  return { ok: true };
}

export async function markAllRead(userId: string) {
  await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
  return { ok: true };
}

export async function unreadCount(userId: string) {
  const count = await prisma.notification.count({
    where: { userId, isRead: false },
  });
  return { count };
}
