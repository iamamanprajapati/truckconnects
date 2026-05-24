import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { authService } from '../../services/authService';
import { useT } from '../../utils/i18n';
import { MAJOR_CITIES } from '../../utils/constants';
import { Role } from '../../types';
import { Icon, Package, Smile, Truck } from '../../components/icons';

export default function Register() {
  const t = useT();
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [role, setRole] = useState<Role | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRoleSelect = (r: Role) => {
    setRole(r);
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(phone)) {
      toast.error('Enter a valid 10-digit Indian mobile number');
      return;
    }
    if (name.length < 2) return toast.error('Enter your full name');
    if (city.length < 2) return toast.error('Select your city');

    setLoading(true);
    try {
      await authService.sendOtp(phone);
      toast.success('OTP sent!');
      navigate('/otp-verify', {
        state: { phone, mode: 'register', name, role, city, email },
      });
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-8">
      <div className="bg-white rounded-2xl shadow-elevated border border-gray-100 p-6 sm:p-8 w-full max-w-2xl">
        {step === 1 && (
          <>
            <div className="text-center mb-8">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-2">
                <Icon icon={Smile} size="xl" className="text-primary" />
              </div>
              <h1 className="font-display text-3xl">Welcome to TruckConnect</h1>
              <p className="text-gray-600 mt-1">{t('selectRole')}</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <button
                onClick={() => handleRoleSelect('TRUCK_OWNER')}
                className="group p-6 border-2 border-gray-200 rounded-2xl text-left hover:border-primary hover:bg-primary/5 transition-all"
              >
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition">
                  <Icon icon={Truck} size="xl" className="text-primary" />
                </div>
                <div className="font-display text-2xl mb-1 group-hover:text-primary transition">{t('truckOwner')}</div>
                <div className="text-sm text-gray-600">Post your return route, get cargo bookings, earn more on every trip.</div>
              </button>
              <button
                onClick={() => handleRoleSelect('CARGO_SENDER')}
                className="group p-6 border-2 border-gray-200 rounded-2xl text-left hover:border-primary hover:bg-primary/5 transition-all"
              >
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition">
                  <Icon icon={Package} size="xl" className="text-primary" />
                </div>
                <div className="font-display text-2xl mb-1 group-hover:text-primary transition">{t('cargoSender')}</div>
                <div className="text-sm text-gray-600">Find verified trucks on your route, book cheaper, track live.</div>
              </button>
            </div>
            <div className="text-center text-sm text-gray-600 mt-6">
              Already have an account?{' '}
              <Link to="/login" className="text-primary font-semibold hover:underline">{t('login')}</Link>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <button onClick={() => setStep(1)} className="text-sm text-gray-600 hover:text-primary mb-4">
              ← {t('back')}
            </button>
            <div className="text-center mb-6">
              <h1 className="font-display text-3xl flex items-center justify-center gap-2">
                <Icon icon={role === 'TRUCK_OWNER' ? Truck : Package} size="lg" className="text-primary" />
                {role === 'TRUCK_OWNER' ? t('truckOwner') : t('cargoSender')}
              </h1>
              <p className="text-gray-600 text-sm mt-1">Almost there — just a few details</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input label={t('name')} value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
              <Input
                label={t('phoneNumber')}
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                icon={<span className="text-sm font-semibold">+91</span>}
                required
              />
              <div>
                <label className="label">{t('city')}</label>
                <input
                  className="input"
                  list="reg-cities"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
                <datalist id="reg-cities">
                  {MAJOR_CITIES.map((c) => <option key={c.name} value={c.name} />)}
                </datalist>
              </div>
              <Input
                label={t('email')}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Button type="submit" loading={loading} fullWidth size="lg">
                {t('continue')} →
              </Button>
              <p className="text-xs text-center text-gray-500">
                {t('devOtpHint')}
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
