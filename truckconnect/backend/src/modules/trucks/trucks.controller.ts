import { Response, NextFunction } from 'express';
import { AuthedRequest } from '../../middleware/auth';
import {
  listMyTrucks,
  createTruck,
  updateTruck,
  deleteTruck,
  attachDocs,
} from './trucks.service';

export async function getMyTrucks(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const trucks = await listMyTrucks(req.user!.userId);
    res.json(trucks);
  } catch (err) {
    next(err);
  }
}

export async function postTruck(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const truck = await createTruck(req.user!.userId, req.body);
    res.status(201).json(truck);
  } catch (err) {
    next(err);
  }
}

export async function putTruck(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const truck = await updateTruck(req.user!.userId, req.params.truckId, req.body);
    res.json(truck);
  } catch (err) {
    next(err);
  }
}

export async function delTruck(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const result = await deleteTruck(req.user!.userId, req.params.truckId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function uploadDocs(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const files = (req as any).files as { [field: string]: Express.Multer.File[] };
    const docs: { rcDocUrl?: string; insuranceDocUrl?: string } = {};
    if (files?.rc?.[0]) docs.rcDocUrl = `/uploads/${files.rc[0].filename}`;
    if (files?.insurance?.[0])
      docs.insuranceDocUrl = `/uploads/${files.insurance[0].filename}`;
    const truck = await attachDocs(req.user!.userId, req.params.truckId, docs);
    res.json(truck);
  } catch (err) {
    next(err);
  }
}
