import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useQuery, useMutation } from '@tanstack/react-query';
import { truckService, tripService } from '../../services/tripService';
import { MAJOR_CITIES, TRUCK_TYPES, BODY_TYPES } from '../../utils/constants';
import { truckTypeLabel, formatDistance } from '../../utils/formatters';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import RouteMap from '../../components/maps/RouteMap';
import Modal from '../../components/ui/Modal';
import { useT } from '../../utils/i18n';
import { Truck } from '../../types';

function haversine(a: number, b: number, c: number, d: number) {
  const R = 6371;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(c - a);
  const dLng = toRad(d - b);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a)) * Math.cos(toRad(c)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)) * 1.3);
}

export default function PostTrip() {
  const t = useT();
  const navigate = useNavigate();

  const { data: trucks, refetch: refetchTrucks } = useQuery<Truck[]>({
    queryKey: ['myTrucks'],
    queryFn: truckService.myTrucks,
  });

  const [truckId, setTruckId] = useState('');
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [arrivalDate, setArrivalDate] = useState('');
  const [availableCapacity, setAvailableCapacity] = useState('');
  const [pricePerTon, setPricePerTon] = useState('');
  const [showAddTruck, setShowAddTruck] = useState(false);

  const selectedTruck = trucks?.find((t) => t.id === truckId);
  const fromMeta = MAJOR_CITIES.find((c) => c.name === fromCity);
  const toMeta = MAJOR_CITIES.find((c) => c.name === toCity);
  const distance = fromMeta && toMeta ? haversine(fromMeta.lat, fromMeta.lng, toMeta.lat, toMeta.lng) : null;

  // Suggested price: ~₹6-8/km for full truck, scaled down
  const suggestedPrice = distance ? Math.round(distance * 0.7) : null;

  const mutation = useMutation({
    mutationFn: (data: any) => tripService.create(data),
    onSuccess: (trip) => {
      toast.success('Trip posted!');
      navigate(`/trips/${trip.id}`);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.error || 'Failed to post trip');
    },
  });

  useEffect(() => {
    if (selectedTruck && !availableCapacity) {
      setAvailableCapacity(String(selectedTruck.capacityTons));
    }
  }, [selectedTruck, availableCapacity]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!truckId) return toast.error('Select a truck');
    if (!fromMeta || !toMeta) return toast.error('Select valid cities');
    if (!departureDate || !arrivalDate) return toast.error('Select dates');
    if (!availableCapacity || !pricePerTon) return toast.error('Enter capacity and price');

    mutation.mutate({
      truckId,
      fromCity: fromMeta.name,
      fromState: fromMeta.state,
      fromLat: fromMeta.lat,
      fromLng: fromMeta.lng,
      toCity: toMeta.name,
      toState: toMeta.state,
      toLat: toMeta.lat,
      toLng: toMeta.lng,
      departureDate,
      estimatedArrival: arrivalDate,
      availableCapacity: parseFloat(availableCapacity),
      totalCapacity: selectedTruck?.capacityTons || parseFloat(availableCapacity),
      pricePerTon: parseFloat(pricePerTon),
    });
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="font-display text-3xl">{t('postTrip')}</h1>
        <p className="text-gray-600">Tell us about your return route and let cargo find you</p>
      </div>

      <form onSubmit={submit} className="card space-y-5">
        <div>
          <label className="label">{t('selectTruck')}</label>
          {trucks && trucks.length === 0 ? (
            <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-xl">
              <p className="text-gray-600 mb-3">No trucks yet</p>
              <Button type="button" onClick={() => setShowAddTruck(true)}>{t('addTruck')}</Button>
            </div>
          ) : (
            <div className="space-y-2">
              <select
                value={truckId}
                onChange={(e) => setTruckId(e.target.value)}
                className="input"
                required
              >
                <option value="">— Select truck —</option>
                {trucks?.map((tr) => (
                  <option key={tr.id} value={tr.id}>
                    {tr.truckNumber} — {truckTypeLabel(tr.truckType)} ({tr.capacityTons} ton)
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowAddTruck(true)}
                className="text-sm text-primary font-semibold hover:underline"
              >
                + {t('addTruck')}
              </button>
            </div>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">{t('fromCity')}</label>
            <input className="input" list="cities-from" value={fromCity} onChange={(e) => setFromCity(e.target.value)} required />
            <datalist id="cities-from">
              {MAJOR_CITIES.map((c) => <option key={c.name} value={c.name} />)}
            </datalist>
          </div>
          <div>
            <label className="label">{t('toCity')}</label>
            <input className="input" list="cities-to" value={toCity} onChange={(e) => setToCity(e.target.value)} required />
            <datalist id="cities-to">
              {MAJOR_CITIES.map((c) => <option key={c.name} value={c.name} />)}
            </datalist>
          </div>
        </div>

        {fromMeta && toMeta && (
          <div>
            <div className="text-sm text-gray-600 mb-2">
              Route Preview — <span className="font-semibold text-gray-900">{formatDistance(distance!)}</span>
            </div>
            <RouteMap fromLat={fromMeta.lat} fromLng={fromMeta.lng} toLat={toMeta.lat} toLng={toMeta.lng} />
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            label={t('departureDate')}
            type="datetime-local"
            value={departureDate}
            onChange={(e) => setDepartureDate(e.target.value)}
            required
          />
          <Input
            label={t('arrivalDate')}
            type="datetime-local"
            value={arrivalDate}
            onChange={(e) => setArrivalDate(e.target.value)}
            required
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Input
            label={t('availableCapacity')}
            type="number"
            step="0.5"
            min="0.1"
            value={availableCapacity}
            onChange={(e) => setAvailableCapacity(e.target.value)}
            hint={selectedTruck ? `Max ${selectedTruck.capacityTons} tons` : undefined}
            required
          />
          <Input
            label={t('pricePerTon')}
            type="number"
            min="0"
            value={pricePerTon}
            onChange={(e) => setPricePerTon(e.target.value)}
            hint={suggestedPrice ? `Suggested: ₹${suggestedPrice}/ton` : undefined}
            required
          />
        </div>

        {suggestedPrice && (
          <button
            type="button"
            onClick={() => setPricePerTon(String(suggestedPrice))}
            className="text-xs text-primary font-semibold hover:underline"
          >
            Use suggested price ₹{suggestedPrice}/ton
          </button>
        )}

        <div className="flex gap-3 pt-3 border-t border-gray-100">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>{t('cancel')}</Button>
          <Button type="submit" loading={mutation.isPending} className="flex-1">{t('postTrip')}</Button>
        </div>
      </form>

      <AddTruckModal
        open={showAddTruck}
        onClose={() => setShowAddTruck(false)}
        onAdded={() => {
          setShowAddTruck(false);
          refetchTrucks();
        }}
      />
    </div>
  );
}

function AddTruckModal({ open, onClose, onAdded }: { open: boolean; onClose: () => void; onAdded: () => void }) {
  const t = useT();
  const [truckNumber, setTruckNumber] = useState('');
  const [truckType, setTruckType] = useState<string>('MINI_TRUCK');
  const [capacity, setCapacity] = useState('');
  const [bodyType, setBodyType] = useState<string>('Open Body');

  const mutation = useMutation({
    mutationFn: (data: any) => truckService.create(data),
    onSuccess: () => {
      toast.success('Truck added!');
      onAdded();
      setTruckNumber('');
      setCapacity('');
    },
    onError: (err: any) => toast.error(err.response?.data?.error || 'Failed to add truck'),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      truckNumber,
      truckType,
      capacityTons: parseFloat(capacity),
      bodyType,
    });
  };

  return (
    <Modal open={open} onClose={onClose} title={t('addTruck')}>
      <form onSubmit={submit} className="space-y-4">
        <Input
          label={t('truckNumber')}
          value={truckNumber}
          onChange={(e) => setTruckNumber(e.target.value.toUpperCase())}
          placeholder="DL01AB1234"
          required
        />
        <div>
          <label className="label">{t('truckType')}</label>
          <select className="input" value={truckType} onChange={(e) => setTruckType(e.target.value)} required>
            {TRUCK_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
        <Input
          label={t('capacityTons')}
          type="number"
          step="0.5"
          min="0.1"
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
          required
        />
        <div>
          <label className="label">{t('bodyType')}</label>
          <select className="input" value={bodyType} onChange={(e) => setBodyType(e.target.value)} required>
            {BODY_TYPES.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
        <Button type="submit" loading={mutation.isPending} fullWidth>Add Truck</Button>
      </form>
    </Modal>
  );
}
