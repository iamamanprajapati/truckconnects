import { Response, NextFunction } from 'express';
import { AuthedRequest } from '../../middleware/auth';
import { getMe, updateMe, getPublicProfile } from './users.service';

export async function getMeCtrl(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const user = await getMe(req.user!.userId);
    res.json(user);
  } catch (err) {
    next(err);
  }
}

export async function updateMeCtrl(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const user = await updateMe(req.user!.userId, req.body);
    res.json(user);
  } catch (err) {
    next(err);
  }
}

export async function uploadProfilePhoto(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const file = (req as any).file;
    if (!file) return res.status(400).json({ error: 'No file uploaded' });
    const url = `/uploads/${file.filename}`;
    const user = await updateMe(req.user!.userId, { profilePhoto: url });
    res.json({ url, user });
  } catch (err) {
    next(err);
  }
}

export async function getPublicProfileCtrl(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const user = await getPublicProfile(req.params.userId);
    res.json(user);
  } catch (err) {
    next(err);
  }
}
