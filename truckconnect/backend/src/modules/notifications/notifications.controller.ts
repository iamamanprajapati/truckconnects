import { Response, NextFunction } from 'express';
import { AuthedRequest } from '../../middleware/auth';
import {
  listNotifications,
  markRead,
  markAllRead,
  unreadCount,
} from './notifications.service';

export async function listCtrl(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    res.json(await listNotifications(req.user!.userId, { page, limit }));
  } catch (err) {
    next(err);
  }
}

export async function readCtrl(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    res.json(await markRead(req.user!.userId, req.params.id));
  } catch (err) {
    next(err);
  }
}

export async function readAllCtrl(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    res.json(await markAllRead(req.user!.userId));
  } catch (err) {
    next(err);
  }
}

export async function unreadCountCtrl(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    res.json(await unreadCount(req.user!.userId));
  } catch (err) {
    next(err);
  }
}
