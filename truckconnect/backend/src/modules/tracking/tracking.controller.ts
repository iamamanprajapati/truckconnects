import { Request, Response, NextFunction } from 'express';
import { AuthedRequest } from '../../middleware/auth';
import {
  startTrip,
  updateLocation,
  stopTrip,
  getLive,
  getRoute,
  getPublicTracking,
} from './tracking.service';
import { getIO } from '../../config/socket';

export async function start(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const result = await startTrip(req.user!.userId, req.params.tripId);
    getIO().of('/tracking').to(`trip:${req.params.tripId}`).emit('driver_started', {
      tripId: req.params.tripId,
      timestamp: new Date(),
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function update(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const { lat, lng, speedKmh } = req.body;
    const result = await updateLocation(req.user!.userId, req.params.tripId, {
      lat: Number(lat),
      lng: Number(lng),
      speedKmh: speedKmh ? Number(speedKmh) : 0,
    });
    const ns = getIO().of('/tracking');
    ns.to(`trip:${req.params.tripId}`).emit('location_changed', {
      lat,
      lng,
      speed: speedKmh,
      address: result.location.address,
      timestamp: result.location.timestamp,
      isHalted: result.isHalted,
    });
    ns.to(`trip:${req.params.tripId}`).emit('eta_update', {
      tripId: req.params.tripId,
      etaMinutes: result.etaMinutes,
      distanceRemainingKm: result.distanceRemainingKm,
    });
    if (result.isHalted) {
      ns.to(`trip:${req.params.tripId}`).emit('truck_halted', {
        tripId: req.params.tripId,
        location: { lat, lng },
      });
    }
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function stop(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const result = await stopTrip(req.user!.userId, req.params.tripId);
    getIO().of('/tracking').to(`trip:${req.params.tripId}`).emit('driver_stopped', {
      tripId: req.params.tripId,
      timestamp: new Date(),
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function live(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await getLive(req.params.tripId));
  } catch (err) {
    next(err);
  }
}

export async function route(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await getRoute(req.params.tripId));
  } catch (err) {
    next(err);
  }
}

export async function publicTrack(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await getPublicTracking(req.params.trackingCode));
  } catch (err) {
    next(err);
  }
}
