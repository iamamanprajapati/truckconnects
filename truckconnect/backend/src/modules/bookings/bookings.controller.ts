import { Response, NextFunction } from 'express';
import { AuthedRequest } from '../../middleware/auth';
import {
  createBooking,
  myBookings,
  getBooking,
  acceptBooking,
  rejectBooking,
  cancelBooking,
  markDelivered,
  rateBooking,
} from './bookings.service';

export async function post(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const b = await createBooking(req.user!.userId, req.body);
    res.status(201).json(b);
  } catch (err) {
    next(err);
  }
}

export async function mine(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    res.json(await myBookings(req.user!.userId));
  } catch (err) {
    next(err);
  }
}

export async function detail(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    res.json(await getBooking(req.params.bookingId, req.user!.userId));
  } catch (err) {
    next(err);
  }
}

export async function accept(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    res.json(await acceptBooking(req.user!.userId, req.params.bookingId));
  } catch (err) {
    next(err);
  }
}

export async function reject(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    res.json(
      await rejectBooking(req.user!.userId, req.params.bookingId, req.body?.reason)
    );
  } catch (err) {
    next(err);
  }
}

export async function cancel(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    res.json(await cancelBooking(req.user!.userId, req.params.bookingId));
  } catch (err) {
    next(err);
  }
}

export async function deliver(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    res.json(await markDelivered(req.user!.userId, req.params.bookingId));
  } catch (err) {
    next(err);
  }
}

export async function rate(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    res.json(
      await rateBooking(
        req.user!.userId,
        req.params.bookingId,
        req.body.rating,
        req.body.comment
      )
    );
  } catch (err) {
    next(err);
  }
}
