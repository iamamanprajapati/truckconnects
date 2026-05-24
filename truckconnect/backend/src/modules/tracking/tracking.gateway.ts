import { Namespace } from 'socket.io';
import { AuthedSocket } from '../../config/socket';
import prisma from '../../config/database';
import { reverseGeocode } from '../../utils/geocode';
import { haversineKm, estimateEtaMinutes } from '../../utils/distance';
import logger from '../../utils/logger';

export function registerTrackingHandlers(ns: Namespace, socket: AuthedSocket) {
  socket.on('join_trip_room', ({ tripId }: { tripId: string }) => {
    if (!tripId) return;
    socket.join(`trip:${tripId}`);
    socket.emit('joined_trip', { tripId });
  });

  socket.on('leave_trip_room', ({ tripId }: { tripId: string }) => {
    if (!tripId) return;
    socket.leave(`trip:${tripId}`);
  });

  socket.on(
    'location_update',
    async (payload: { tripId: string; lat: number; lng: number; speed?: number }) => {
      const { tripId, lat, lng, speed } = payload;
      if (!socket.userId) return;

      try {
        const trip = await prisma.trip.findUnique({ where: { id: tripId } });
        if (!trip || trip.ownerId !== socket.userId) return;

        const address = await reverseGeocode(lat, lng);
        await prisma.location.create({
          data: {
            tripId,
            latitude: lat,
            longitude: lng,
            speedKmh: speed || 0,
            address,
          },
        });

        const remainingKm = haversineKm(lat, lng, trip.toLat, trip.toLng);
        const etaMinutes = estimateEtaMinutes(remainingKm);

        ns.to(`trip:${tripId}`).emit('location_changed', {
          lat,
          lng,
          speed,
          address,
          timestamp: new Date(),
        });
        ns.to(`trip:${tripId}`).emit('eta_update', {
          tripId,
          etaMinutes,
          distanceRemainingKm: Math.round(remainingKm),
        });
      } catch (err: any) {
        logger.error(`Socket location_update error: ${err.message}`);
      }
    }
  );

  socket.on('trip_started', ({ tripId }) => {
    ns.to(`trip:${tripId}`).emit('driver_started', { tripId, timestamp: new Date() });
  });

  socket.on('trip_ended', ({ tripId }) => {
    ns.to(`trip:${tripId}`).emit('driver_stopped', { tripId, timestamp: new Date() });
  });
}
