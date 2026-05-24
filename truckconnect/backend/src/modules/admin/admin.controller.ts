import { Response, NextFunction } from 'express';
import { AuthedRequest } from '../../middleware/auth';
import * as svc from './admin.service';

export async function stats(_req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    res.json(await svc.platformStats());
  } catch (err) {
    next(err);
  }
}

export async function users(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    res.json(
      await svc.allUsers({
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 20,
        role: req.query.role as string | undefined,
      })
    );
  } catch (err) {
    next(err);
  }
}

export async function verify(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    res.json(await svc.verifyUser(req.params.id));
  } catch (err) {
    next(err);
  }
}

export async function suspend(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    res.json(await svc.suspendUser(req.params.id));
  } catch (err) {
    next(err);
  }
}

export async function trips(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    res.json(
      await svc.allTrips({
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 20,
        status: req.query.status as string | undefined,
      })
    );
  } catch (err) {
    next(err);
  }
}

export async function bookings(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    res.json(
      await svc.allBookings({
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 20,
        status: req.query.status as string | undefined,
      })
    );
  } catch (err) {
    next(err);
  }
}

export async function transactions(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    res.json(
      await svc.allTransactions({
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 20,
      })
    );
  } catch (err) {
    next(err);
  }
}

export async function disputes(_req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    res.json(await svc.disputes());
  } catch (err) {
    next(err);
  }
}

export async function resolveDispute(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    res.json(await svc.resolveDispute(req.params.id, req.body.resolution));
  } catch (err) {
    next(err);
  }
}
