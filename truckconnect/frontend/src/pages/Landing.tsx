import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { useT } from '../utils/i18n';
import { MAJOR_CITIES } from '../utils/constants';
import StarRating from '../components/ui/StarRating';
import {
  Icon,
  Truck,
  Package,
  ShieldCheck,
  LocateFixed,
  CreditCard,
  Languages,
  Headphones,
  ArrowRight,
} from '../components/icons';

const POPULAR_ROUTES = [
  { from: 'Delhi', to: 'Mumbai', avg: 850 },
  { from: 'Delhi', to: 'Bangalore', avg: 1100 },
  { from: 'Mumbai', to: 'Pune', avg: 600 },
  { from: 'Bangalore', to: 'Chennai', avg: 1500 },
  { from: 'Delhi', to: 'Kolkata', avg: 750 },
  { from: 'Mumbai', to: 'Ahmedabad', avg: 700 },
];

const TESTIMONIALS = [
  {
    name: 'Rajesh Kumar',
    role: 'Truck Owner, Delhi',
    text: '"TruckConnect ने मेरी खाली वापसी का problem solve कर दिया। अब हर ट्रिप profitable है।"',
    rating: 5,
  },
  {
    name: 'Priya Patel',
    role: 'Cargo Sender, Mumbai',
    text: '"Bookings cheap, live tracking accurate, drivers verified. Never going back to old brokers!"',
    rating: 5,
  },
  {
    name: 'Suresh Singh',
    role: 'Truck Owner, Bangalore',
    text: '"Hindi support बहुत अच्छा है। Easy to use और payments time पर मिल जाते हैं।"',
    rating: 5,
  },
];

export default function Landing() {
  const t = useT();
  const navigate = useNavigate();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    if (date) params.set('date', date);
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-secondary via-secondary to-secondary-light text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
          backgroundImage: 'radial-gradient(circle at 20% 30%, #FF6B35 0%, transparent 30%), radial-gradient(circle at 80% 70%, #FF6B35 0%, transparent 30%)',
        }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 bg-primary/20 text-primary-light rounded-full text-sm font-semibold mb-4">
              <Icon icon={Truck} size="sm" className="text-primary-light" />
              India's #1 Freight Marketplace
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold mb-4 leading-tight">
              {t('heroTitle')}
            </h1>
            <p className="text-lg sm:text-xl text-gray-300 mb-8 max-w-2xl">
              {t('heroSubtitle')}
            </p>

            <div className="flex flex-wrap gap-3 mb-10">
              <Link to="/register" className="btn-primary text-base">
                {t('iAmTruckOwner')}
              </Link>
              <Link to="/register" className="btn-outline bg-white/10 border-white/30 text-white hover:bg-white hover:text-secondary">
                {t('iAmCargoSender')}
              </Link>
            </div>
          </div>

          {/* Search bar */}
          <form
            onSubmit={handleSearch}
            className="bg-white rounded-2xl shadow-elevated p-4 sm:p-5 max-w-5xl"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block">{t('fromCity')}</label>
                <input
                  type="text"
                  list="cities"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  placeholder="Delhi"
                  className="input text-gray-900"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block">{t('toCity')}</label>
                <input
                  type="text"
                  list="cities"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  placeholder="Mumbai"
                  className="input text-gray-900"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 block">{t('pickDate')}</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="input text-gray-900"
                />
              </div>
              <div className="flex items-end">
                <button type="submit" className="btn-primary w-full inline-flex items-center justify-center gap-2">
                  {t('searchTrucks')}
                  <Icon icon={ArrowRight} size="sm" />
                </button>
              </div>
            </div>
            <datalist id="cities">
              {MAJOR_CITIES.map((c) => <option key={c.name} value={c.name} />)}
            </datalist>
          </form>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-10 max-w-3xl">
            <div className="text-center sm:text-left">
              <div className="font-display text-3xl sm:text-4xl font-bold text-primary">12,450</div>
              <div className="text-sm text-gray-400">{t('tripsCompleted')}</div>
            </div>
            <div className="text-center sm:text-left">
              <div className="font-display text-3xl sm:text-4xl font-bold text-primary">₹2.3 Cr</div>
              <div className="text-sm text-gray-400">{t('saved')}</div>
            </div>
            <div className="text-center sm:text-left">
              <div className="font-display text-3xl sm:text-4xl font-bold text-primary">8,900</div>
              <div className="text-sm text-gray-400">{t('happyUsers')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl sm:text-4xl text-center mb-3">{t('howItWorks')}</h2>
        <p className="text-center text-gray-600 mb-12">Simple 3-step process for both truck owners and cargo senders</p>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-7">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
              <Icon icon={Truck} size="lg" className="text-primary" />
            </div>
            <h3 className="font-display text-2xl mb-4 text-primary">For Truck Owners</h3>
            <div className="space-y-4">
              <Step n={1} title="Post Your Return Route" desc="Tell us when and where your truck is going" />
              <Step n={2} title="Get Booking Requests" desc="Cargo senders find you. Accept what fits." />
              <Step n={3} title="Earn More" desc="No more empty वापसी. Extra income every trip." />
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-7">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
              <Icon icon={Package} size="lg" className="text-primary" />
            </div>
            <h3 className="font-display text-2xl mb-4 text-primary">For Cargo Senders</h3>
            <div className="space-y-4">
              <Step n={1} title="Search Trucks" desc="Find verified trucks on your route" />
              <Step n={2} title="Book & Pay Advance" desc="Secure 25% advance via Razorpay" />
              <Step n={3} title="Track Live" desc="GPS tracking till delivery, with ETAs" />
            </div>
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl sm:text-4xl text-center mb-12">{t('whyTruckConnect')}</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Feature icon={ShieldCheck} title={t('verifiedTrucks')} />
            <Feature icon={LocateFixed} title={t('liveGps')} />
            <Feature icon={CreditCard} title={t('securePayment')} />
            <Feature icon={Languages} title={t('bilingual')} />
            <Feature icon={Headphones} title={t('support247')} />
          </div>
        </div>
      </section>

      {/* Popular routes */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl sm:text-4xl text-center mb-12">{t('popularRoutes')}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {POPULAR_ROUTES.map((r) => (
            <Link
              key={`${r.from}-${r.to}`}
              to={`/search?from=${r.from}&to=${r.to}`}
              className="bg-white rounded-2xl shadow-card border border-gray-100 p-5 hover:shadow-elevated hover:-translate-y-0.5 transition-all"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-lg">{r.from} → {r.to}</div>
                  <div className="text-sm text-gray-500">Average price</div>
                </div>
                <div className="font-display text-2xl text-primary font-bold">₹{r.avg}/t</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-gradient-to-br from-primary/5 to-orange-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl sm:text-4xl text-center mb-12">{t('testimonials')}</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-card border border-gray-100 p-6">
                <div className="mb-3">
                  <StarRating rating={t.rating} size={18} />
                </div>
                <p className="text-gray-700 italic mb-4 leading-relaxed">{t.text}</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-semibold">{t.name}</div>
                    <div className="text-xs text-gray-500">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-secondary text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-4xl mb-4">Ready to ride the smart way?</h2>
          <p className="text-gray-300 mb-8 text-lg">Join 8,900+ users already saving money and earning more.</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/register" className="btn-primary text-base">Get Started — Free</Link>
            <Link to="/search" className="btn-outline bg-white/10 border-white/30 text-white hover:bg-white hover:text-secondary">Browse Trucks</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function Step({ n, title, desc }: { n: number; title: string; desc: string }) {
  return (
    <div className="flex gap-3">
      <div className="w-9 h-9 rounded-full bg-primary text-white font-bold flex items-center justify-center shrink-0">{n}</div>
      <div>
        <div className="font-semibold">{title}</div>
        <div className="text-sm text-gray-600">{desc}</div>
      </div>
    </div>
  );
}

function Feature({ icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <div className="text-center p-4 rounded-2xl bg-gradient-to-br from-gray-50 to-white border border-gray-100">
      <div className="flex justify-center mb-2">
        <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
          <Icon icon={icon} size="lg" className="text-primary" />
        </div>
      </div>
      <div className="font-semibold text-sm">{title}</div>
    </div>
  );
}
