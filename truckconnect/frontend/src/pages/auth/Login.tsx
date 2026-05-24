import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { authService } from '../../services/authService';
import { useT } from '../../utils/i18n';
import { Icon, Lightbulb, TruckLogo } from '../../components/icons';

export default function Login() {
  const t = useT();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(phone)) {
      toast.error('Enter a valid 10-digit Indian mobile number');
      return;
    }
    setLoading(true);
    try {
      await authService.sendOtp(phone);
      toast.success('OTP sent! Check your phone (dev: 123456)');
      navigate('/otp-verify', { state: { phone, mode: 'login' } });
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-8">
      <div className="bg-white rounded-2xl shadow-elevated border border-gray-100 p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-2">
            <TruckLogo size="xl" className="text-primary" />
          </div>
          <h1 className="font-display text-3xl">{t('welcomeBack')}</h1>
          <p className="text-gray-600 text-sm mt-1">{t('enterPhone')}</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            label={t('phoneNumber')}
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
            placeholder="9876543210"
            icon={<span className="text-sm font-semibold">+91</span>}
            autoFocus
          />
          <Button type="submit" loading={loading} fullWidth size="lg">
            {t('sendOtp')}
          </Button>
        </form>

        <div className="text-center text-sm text-gray-600 mt-6">
          New here?{' '}
          <Link to="/register" className="text-primary font-semibold hover:underline">
            {t('register')}
          </Link>
        </div>

        <div className="mt-6 p-3 bg-gray-50 rounded-lg text-xs text-gray-600 text-center flex flex-col items-center gap-1">
          <span className="inline-flex items-center gap-1.5">
            <Icon icon={Lightbulb} size="sm" className="text-warning" />
            {t('devOtpHint')}
          </span>
          <br />
          <span className="text-gray-500">Try: 9000000001 (Trucker) or 9100000001 (Sender)</span>
        </div>
      </div>
    </div>
  );
}
