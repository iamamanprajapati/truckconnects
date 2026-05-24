import { Request, Response, NextFunction } from 'express';
import { AuthedRequest } from '../../middleware/auth';
import {
  searchTrips,
  createTrip,
  listMyTrips,
  getTrip,
  updateTrip,
  cancelTrip,
  getTripBookings,
} from './trips.service';

export async function search(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await searchTrips(req.query as any);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function postTrip(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const trip = await createTrip(req.user!.userId, req.body);
    res.status(201).json(trip);
  } catch (err) {
    next(err);
  }
}

export async function myTrips(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const trips = await listMyTrips(req.user!.userId);
    res.json(trips);
  } catch (err) {
    next(err);
  }
}

export async function tripDetail(req: Request, res: Response, next: NextFunction) {
  try {
    const trip = await getTrip(req.params.tripId);
    res.json(trip);
  } catch (err) {
    next(err);
  }
}

export async function putTrip(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const trip = await updateTrip(req.user!.userId, req.params.tripId, req.body);
    res.json(trip);
  } catch (err) {
    next(err);
  }
}

export async function delTrip(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const trip = await cancelTrip(req.user!.userId, req.params.tripId);
    res.json(trip);
  } catch (err) {
    next(err);
  }
}

export async function tripBookings(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const bookings = await getTripBookings(req.user!.userId, req.params.tripId);
    res.json(bookings);
  } catch (err) {
    next(err);
  }
}
