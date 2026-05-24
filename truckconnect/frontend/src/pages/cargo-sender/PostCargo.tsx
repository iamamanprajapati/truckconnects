import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { MAJOR_CITIES, CARGO_TYPES } from '../../utils/constants';
import { useT } from '../../utils/i18n';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import RouteMap from '../../components/maps/RouteMap';

export default function PostCargo() {
  const t = useT();
  const navigate = useNavigate();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [weight, setWeight] = useState('');
  const [type, setType] = useState('General Goods');
  const [budget, setBudget] = useState('');
  const [date, setDate] = useState('');

  const fromMeta = MAJOR_CITIES.find((c) => c.name === from);
  const toMeta = MAJOR_CITIES.find((c) => c.name === to);

  const search = () => {
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    if (date) params.set('date', date);
    if (weight) params.set('minCapacity', weight);
    if (budget) params.set('maxPrice', String(Math.round(parseFloat(budget) / parseFloat(weight || '1'))));
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl mb-2">{t('postCargo')}</h1>
      <p className="text-gray-600 mb-6">Tell us about your cargo — we'll find matching trucks on your route.</p>

      <div className="card space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">{t('pickup')}</label>
            <input className="input" list="pc-cities" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="label">{t('drop')}</label>
            <input className="input" list="pc-cities" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        </div>
        <datalist id="pc-cities">
          {MAJOR_CITIES.map((c) => <option key={c.name} value={c.name} />)}
        </datalist>

        {fromMeta && toMeta && (
          <RouteMap fromLat={fromMeta.lat} fromLng={fromMeta.lng} toLat={toMeta.lat} toLng={toMeta.lng} />
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            label={t('cargoWeight')}
            type="number"
            step="0.5"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
          <div>
            <label className="label">{t('cargoType')}</label>
            <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
              {CARGO_TYPES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <Input
            label="Budget (₹, total)"
            type="number"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            hint="We'll search matching trucks"
          />
        </div>

        <Button onClick={search} fullWidth size="lg">
          Find Matching Trucks →
        </Button>
      </div>
    </div>
  );
}
