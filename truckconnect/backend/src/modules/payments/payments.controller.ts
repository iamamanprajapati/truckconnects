import { Request, Response, NextFunction } from 'express';
import { AuthedRequest } from '../../middleware/auth';
import {
  createOrder,
  verifyPayment,
  paymentHistory,
  handleWebhook,
} from './payments.service';

export async function createOrderCtrl(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const result = await createOrder(req.user!.userId, req.body.bookingId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function verifyCtrl(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const result = await verifyPayment(req.user!.userId, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function historyCtrl(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    res.json(await paymentHistory(req.user!.userId));
  } catch (err) {
    next(err);
  }
}

export async function webhookCtrl(req: Request, res: Response, next: NextFunction) {
  try {
    const signature = req.headers['x-razorpay-signature'] as string;
    const raw = (req as any).rawBody as Buffer;
    const result = await handleWebhook(raw, signature || '');
    res.json(result);
  } catch (err) {
    next(err);
  }
}
