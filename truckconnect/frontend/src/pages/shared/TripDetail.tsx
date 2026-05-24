import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { tripService } from '../../services/tripService';
import { bookingService } from '../../services/bookingService';
import { FullPageSpinner } from '../../components/ui/Spinner';
import RouteMap from '../../components/maps/RouteMap';
import Badge from '../../components/ui/Badge';
import VerifiedBadge from '../../components/ui/VerifiedBadge';
import StarRating from '../../components/ui/StarRating';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { TRIP_STATUS_COLORS, CARGO_TYPES } from '../../utils/constants';
import { useAuthStore } from '../../store/authStore';
import { useT } from '../../utils/i18n';
import { formatCurrencyFull, formatDate, formatDistance, truckTypeLabel } from '../../utils/formatters';

export default function TripDetail() {
  const t = useT();
  const navigate = useNavigate();
  const { tripId = '' } = useParams();
  const { isAuthenticated, user } = useAuthStore();

  const [bookOpen, setBookOpen] = useState(false);

  const { data: trip, isLoading } = useQuery({
    queryKey: ['trip', tripId],
    queryFn: () => tripService.getTrip(tripId),
    enabled: !!tripId,
  });

  if (isLoading || !trip) return <FullPageSpinner />;

  const canBook = isAuthenticated && user?.role === 'CARGO_SENDER' && ['AVAILABLE', 'PARTIALLY_BOOKED'].includes(trip.status);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <button onClick={() => navigate(-1)} className="text-sm text-gray-600 hover:text-primary mb-3">← Back</button>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h1 className="font-display text-3xl">{trip.fromCity} → {trip.toCity}</h1>
                <div className="text-sm text-gray-600">
                  {trip.fromState} to {trip.toState} • {formatDistance(trip.distanceKm)}
                </div>
              </div>
              <Badge color={TRIP_STATUS_COLORS[trip.status]}>{trip.status.replace('_', ' ')}</Badge>
            </div>

            <RouteMap fromLat={trip.fromLat} fromLng={trip.fromLng} toLat={trip.toLat} toLng={trip.toLng} height="280px" />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
              <Info label="Departure" value={formatDate(trip.departureDate)} />
              <Info label="Arrival" value={formatDate(trip.estimatedArrival)} />
              <Info label="Available" value={`${trip.availableCapacity} t`} />
              <Info label="Total" value={`${trip.totalCapacity} t`} />
            </div>
          </div>

          {trip.truck && (
            <div className="card">
              <h2 className="font-display text-xl mb-3">Truck Details</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <Info label="Truck Number" value={trip.truck.truckNumber} />
                <Info label="Type" value={truckTypeLabel(trip.truck.truckType)} />
                <Info label="Body" value={trip.truck.bodyType} />
                <Info label="Capacity" value={`${trip.truck.capacityTons} tons`} />
              </div>
              {trip.truck.isVerified && <VerifiedBadge label="Verified Truck" />}
            </div>
          )}

          {trip.owner && (
            <div className="card">
              <h2 className="font-display text-xl mb-3">Driver</h2>
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full bg-primary/10 text-primary font-bold text-xl flex items-center justify-center">
                  {trip.owner.name.charAt(0)}
                </div>
                <div>
                  <div className="font-bold text-lg">{trip.owner.name}</div>
                  <div className="text-sm text-gray-600">{trip.owner.city}</div>
                  <StarRating rating={trip.owner.averageRating || 0} showNumber />
                  <div className="text-xs text-gray-500">{trip.owner.totalRatings || 0} reviews</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right pricing card */}
        <aside className="lg:sticky lg:top-20 self-start">
          <div className="card">
            <div className="text-xs text-gray-500 uppercase font-semibold mb-1">Price</div>
            <div className="font-display text-4xl font-bold text-primary">{formatCurrencyFull(trip.pricePerTon)}</div>
            <div className="text-sm text-gray-500">{t('perTon')}</div>

            {trip.totalPrice && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="text-xs text-gray-500">Or full truck</div>
                <div className="font-bold text-xl">{formatCurrencyFull(trip.totalPrice)}</div>
              </div>
            )}

            <div className="mt-4">
              <div className="text-sm text-gray-600 mb-1">Capacity</div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-success to-primary"
                  style={{ width: `${100 - (trip.availableCapacity / trip.totalCapacity) * 100}%` }}
                />
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {trip.availableCapacity} of {trip.totalCapacity} tons available
              </div>
            </div>

            {canBook ? (
              <Button onClick={() => setBookOpen(true)} fullWidth className="mt-4">
                {t('bookNow')}
              </Button>
            ) : !isAuthenticated ? (
              <Link to="/login" className="btn-primary w-full mt-4 block text-center">Login to Book</Link>
            ) : (
              <div className="text-sm text-gray-500 mt-4 text-center">Not available for booking</div>
            )}
          </div>
        </aside>
      </div>

      {bookOpen && (
        <BookModal
          tripId={trip.id}
          availableCapacity={trip.availableCapacity}
          pricePerTon={trip.pricePerTon}
          fromCity={trip.fromCity}
          toCity={trip.toCity}
          onClose={() => setBookOpen(false)}
          onBooked={(id) => {
            setBookOpen(false);
            toast.success('Booking request sent!');
            navigate('/sender/bookings');
          }}
        />
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: any }) {
  return (
    <div>
      <div className="text-xs text-gray-500">{label}</div>
      <div className="font-semibold">{value}</div>
    </div>
  );
}

function BookModal({
  tripId,
  availableCapacity,
  pricePerTon,
  fromCity,
  toCity,
  onClose,
  onBooked,
}: {
  tripId: string;
  availableCapacity: number;
  pricePerTon: number;
  fromCity: string;
  toCity: string;
  onClose: () => void;
  onBooked: (id: string) => void;
}) {
  const t = useT();
  const [weight, setWeight] = useState('');
  const [cargoType, setCargoType] = useState<string>(CARGO_TYPES[0]);
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');

  const mut = useMutation({
    mutationFn: (data: any) => bookingService.create(data),
    onSuccess: (b) => onBooked(b.id),
    onError: (err: any) => toast.error(err.response?.data?.error || 'Failed'),
  });

  const total = parseFloat(weight || '0') * pricePerTon;
  const advance = Math.round(total * 0.25);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(weight);
    if (!w || w <= 0) return toast.error('Enter valid weight');
    if (w > availableCapacity) return toast.error(`Max ${availableCapacity} tons available`);
    mut.mutate({
      tripId,
      pickupCity: fromCity,
      dropCity: toCity,
      cargoWeight: w,
      cargoType,
      cargoDescription: description || undefined,
      specialInstructions: instructions || undefined,
    });
  };

  return (
    <Modal open onClose={onClose} title="Book This Truck">
      <form onSubmit={submit} className="space-y-4">
        <Input
          label={t('cargoWeight')}
          type="number"
          step="0.1"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          hint={`Max ${availableCapacity} tons`}
          required
        />
        <div>
          <label className="label">{t('cargoType')}</label>
          <select className="input" value={cargoType} onChange={(e) => setCargoType(e.target.value)} required>
            {CARGO_TYPES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <Input
          label={t('cargoDescription')}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="E.g., 100 cartons of electronics"
        />
        <Input
          label={t('specialInstructions')}
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          placeholder="E.g., Handle carefully, fragile items"
        />

        {weight && parseFloat(weight) > 0 && (
          <div className="p-4 bg-primary/5 rounded-xl">
            <div className="flex justify-between mb-1">
              <span className="text-gray-700">Total cost</span>
              <span className="font-bold text-lg">{formatCurrencyFull(total)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Advance (25%)</span>
              <span className="font-semibold text-primary">{formatCurrencyFull(advance)}</span>
            </div>
          </div>
        )}

        <Button type="submit" loading={mut.isPending} fullWidth size="lg">
          {t('sendBookingRequest')}
        </Button>
      </form>
    </Modal>
  );
}
