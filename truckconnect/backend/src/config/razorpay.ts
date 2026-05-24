import Razorpay from 'razorpay';
import logger from '../utils/logger';

let razorpay: Razorpay | null = null;

export function getRazorpay(): Razorpay {
  if (!razorpay) {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      logger.warn('Razorpay keys missing — using demo mode (payments will be mocked).');
    }
    razorpay = new Razorpay({
      key_id: keyId || 'rzp_test_demo',
      key_secret: keySecret || 'demo_secret',
    });
  }
  return razorpay;
}

export default getRazorpay;
