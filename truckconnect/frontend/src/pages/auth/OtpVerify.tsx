import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Button from '../../components/ui/Button';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../store/authStore';
import { useT } from '../../utils/i18n';
import { Icon, Lightbulb, Mail } from '../../components/icons';

interface NavState {
  phone: string;
  mode: 'login' | 'register';
  name?: string;
  role?: 'TRUCK_OWNER' | 'CARGO_SENDER';
  city?: string;
  email?: string;
}

export default function OtpVerify() {
  const t = useT();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as NavState | null;
  const setAuth = useAuthStore((s) => s.setAuth);

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendIn, setResendIn] = useState(30);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = setTimeout(() => setResendIn((n) => n - 1), 1000);
    return () => clearTimeout(id);
  }, [resendIn]);

  if (!state?.phone) return <Navigate to="/login" replace />;

  const handleChange = (i: number, val: string) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[i] = digit;
    setOtp(next);
    if (digit && i < 5) inputs.current[i + 1]?.focus();
    if (next.every((c) => c) && next.join('').length === 6) submit(next.join(''));
  };

  const handleKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) inputs.current[i - 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (text.length === 6) {
      setOtp(text.split(''));
      submit(text);
    }
  };

  const submit = async (code?: string) => {
    const otpStr = code || otp.join('');
    if (otpStr.length !== 6) return toast.error('Enter all 6 digits');
    setLoading(true);
    try {
      const res = await authService.verifyOtp({
        phone: state.phone,
        otp: otpStr,
        name: state.name,
        role: state.role,
        city: state.city,
        email: state.email,
      });
      setAuth({ user: res.user, accessToken: res.accessToken, refreshToken: res.refreshToken });
      toast.success(`Welcome ${res.user.name}!`);
      const target =
        res.user.role === 'TRUCK_OWNER' ? '/owner/dashboard' :
        res.user.role === 'CARGO_SENDER' ? '/sender/dashboard' :
        res.user.role === 'ADMIN' ? '/admin' : '/';
      navigate(target, { replace: true });
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Invalid OTP');
      setOtp(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    try {
      await authService.sendOtp(state.phone);
      toast.success('New OTP sent');
      setResendIn(30);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to resend');
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-8">
      <div className="bg-white rounded-2xl shadow-elevated border border-gray-100 p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-2">
            <Icon icon={Mail} size="xl" className="text-primary" />
          </div>
          <h1 className="font-display text-3xl">{t('verifyOtp')}</h1>
          <p className="text-gray-600 text-sm mt-1">
            Enter the OTP sent to <span className="font-semibold">+91 {state.phone}</span>
          </p>
        </div>

        <div className="flex gap-2 justify-center mb-6">
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => (inputs.current[i] = el)}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKey(i, e)}
              onPaste={handlePaste}
              autoFocus={i === 0}
              className="w-12 h-14 text-center text-2xl font-bold border-2 border-gray-300 rounded-xl focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          ))}
        </div>

        <Button onClick={() => submit()} loading={loading} fullWidth size="lg">
          {t('verifyOtp')}
        </Button>

        <div className="text-center text-sm text-gray-600 mt-6">
          {resendIn > 0 ? (
            <span>Resend OTP in {resendIn}s</span>
          ) : (
            <button onClick={resend} className="text-primary font-semibold hover:underline">
              {t('resendOtp')}
            </button>
          )}
        </div>

        <div className="mt-6 p-3 bg-gray-50 rounded-lg text-xs text-gray-600 text-center inline-flex items-center justify-center gap-1.5 w-full">
          <Icon icon={Lightbulb} size="sm" className="text-warning shrink-0" />
          {t('devOtpHint')}
        </div>
      </div>
    </div>
  );
}
