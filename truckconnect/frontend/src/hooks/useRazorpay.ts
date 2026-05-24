import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { paymentService } from '../services/paymentService';

declare global {
  interface Window {
    Razorpay: any;
  }
}

function loadRazorpayScript() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function useRazorpay() {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadRazorpayScript();
  }, []);

  const pay = useCallback(
    async (bookingId: string, userPhone: string, userName: string, onSuccess: () => void) => {
      setLoading(true);
      try {
        const order = await paymentService.createOrder(bookingId);
        const ready = await loadRazorpayScript();
        if (!ready) {
          toast.error('Failed to load payment gateway');
          setLoading(false);
          return;
        }

        // Demo mode — Razorpay won't open without real keys. Verify directly.
        if (String(order.orderId).startsWith('order_demo_') || !order.keyId) {
          const verify = await paymentService.verify({
            razorpayOrderId: order.orderId,
            razorpayPaymentId: 'pay_demo_' + Date.now(),
            razorpaySignature: 'demo_signature',
            bookingId,
          });
          if (verify.verified) {
            toast.success('Demo payment successful!');
            onSuccess();
          }
          setLoading(false);
          return;
        }

        const options = {
          key: order.keyId,
          amount: order.amount,
          currency: order.currency,
          name: 'TruckConnect',
          description: 'Freight Booking Advance',
          order_id: order.orderId,
          prefill: { contact: userPhone, name: userName },
          theme: { color: '#FF6B35' },
          handler: async (response: any) => {
            try {
              await paymentService.verify({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                bookingId,
              });
              toast.success('Payment successful!');
              onSuccess();
            } catch (err: any) {
              toast.error(err.response?.data?.error || 'Payment verification failed');
            }
          },
          modal: {
            ondismiss: () => setLoading(false),
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } catch (err: any) {
        toast.error(err.response?.data?.error || 'Payment failed');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { pay, loading };
}
