import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { registerTrackingHandlers } from '../modules/tracking/tracking.gateway';
import { registerNotificationHandlers } from '../modules/notifications/notifications.gateway';
import logger from '../utils/logger';

export interface AuthedSocket extends Socket {
  userId?: string;
  role?: string;
}

let io: Server | null = null;

export function initSocket(server: HttpServer): Server {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      credentials: true,
    },
  });

  const trackingNs = io.of('/tracking');
  const notificationsNs = io.of('/notifications');

  const authenticate = (socket: AuthedSocket, next: (err?: Error) => void) => {
    const token =
      socket.handshake.auth?.token ||
      (socket.handshake.headers?.authorization || '').replace('Bearer ', '');
    if (!token) {
      // Allow anonymous connections for public tracking page
      return next();
    }
    try {
      const decoded: any = jwt.verify(token, process.env.JWT_SECRET as string);
      socket.userId = decoded.userId;
      socket.role = decoded.role;
      return next();
    } catch (err) {
      logger.warn('Socket auth failed: invalid token');
      return next();
    }
  };

  trackingNs.use(authenticate);
  notificationsNs.use(authenticate);

  trackingNs.on('connection', (socket: AuthedSocket) => {
    logger.info(`Tracking connected: ${socket.id} userId=${socket.userId || 'anon'}`);
    registerTrackingHandlers(trackingNs, socket);
    socket.on('disconnect', () => {
      logger.info(`Tracking disconnected: ${socket.id}`);
    });
  });

  notificationsNs.on('connection', (socket: AuthedSocket) => {
    logger.info(`Notifications connected: ${socket.id} userId=${socket.userId || 'anon'}`);
    registerNotificationHandlers(notificationsNs, socket);
    socket.on('disconnect', () => {
      logger.info(`Notifications disconnected: ${socket.id}`);
    });
  });

  return io;
}

export function getIO(): Server {
  if (!io) throw new Error('Socket.io not initialized. Call initSocket first.');
  return io;
}
