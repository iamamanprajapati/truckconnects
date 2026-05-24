import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { tripService } from '../../services/tripService';
import { trackingService } from '../../services/trackingService';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useSocket } from '../../hooks/useSocket';
import { FullPageSpinner } from '../../components/ui/Spinner';
import LiveTrackingMap from '../../components/maps/LiveTrackingMap';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { formatDate, formatEta, formatDistance } from '../../utils/formatters';
import { TRIP_STATUS_COLORS } from '../../utils/constants';
import { useT } from '../../utils/i18n';
import { Icon, Link2, MapPin, Pause, Phone, Play, Rocket } from '../../components/icons';

export default function ActiveTracking() {
  const t = useT();
  const navigate = useNavigate();
  const { tripId = '' } = useParams();
  const qc = useQueryClient();
  const socketRef = useSocket('/tracking');

  const [isLive, setIsLive] = useState(false);
  const [currentPos, setCurrentPos] = useState<{ lat: number; lng: number } | null>(null);
  const [speed, setSpeed] = useState(0);
  const [route, setRoute] = useState<Array<{ latitude: number; longitude: number }>>([]);

  const { data: trip, isLoading } = useQuery({
    queryKey: ['trip', tripId],
    queryFn: () => tripService.getTrip(tripId),
    enabled: !!tripId,
  });

  // Initialize state from trip status
  useEffect(() => {
    if (trip?.status === 'IN_TRANSIT') setIsLive(true);
  }, [trip?.status]);

  // Fetch initial route
  useEffect(() => {
    if (!tripId) return;
    trackingService.route(tripId).then((r) => {
      setRoute(r);
      if (r.length > 0) {
        const last = r[r.length - 1];
        setCurrentPos({ lat: last.latitude, lng: last.longitude });
      }
    }).catch(() => {});
  }, [tripId]);

  // Update location periodically when live
  useGeolocation(isLive, async (pos) => {
    setCurrentPos({ lat: pos.lat, lng: pos.lng });
    setSpeed(pos.speedKmh);
    setRoute((r) => [...r, { latitude: pos.lat, longitude: pos.lng }]);

    // Push via socket
    socketRef.current?.emit('location_update', {
      tripId,
      lat: pos.lat,
      lng: pos.lng,
      speed: pos.speedKmh,
    });

    // Also persist to DB
    try {
      await trackingService.update(tripId, { lat: pos.lat, lng: pos.lng, speedKmh: pos.speedKmh });
    } catch (err: any) {
      console.error('Update failed', err);
    }
  });

  const startTrip = async () => {
    try {
      await trackingService.start(tripId);
      socketRef.current?.emit('trip_started', { tripId });
      setIsLive(true);
      toast.success('Trip started! GPS tracking is active.');
      qc.invalidateQueries({ queryKey: ['trip', tripId] });
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to start trip');
    }
  };

  const stopTrip = async () => {
    if (!confirm('End trip & mark all cargo as delivered?')) return;
    try {
      await trackingService.stop(tripId);
      socketRef.current?.emit('trip_ended', { tripId });
      setIsLive(false);
      toast.success('Trip completed!');
      qc.invalidateQueries({ queryKey: ['trip', tripId] });
      navigate('/owner/trips');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed');
    }
  };

  const pauseTrip = () => {
    setIsLive(false);
    toast.success('GPS paused. Restart when moving again.');
  };

  if (isLoading || !trip) return <FullPageSpinner />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <button onClick={() => navigate(-1)} className="text-sm text-gray-600 hover:text-primary mb-1">← Back</button>
          <h1 className="font-display text-2xl">{trip.fromCity} → {trip.toCity}</h1>
          <div className="text-sm text-gray-600">
            {formatDate(trip.departureDate)} • {formatDistance(trip.distanceKm)}
          </div>
        </div>
        <Badge color={TRIP_STATUS_COLORS[trip.status]}>{trip.status.replace('_', ' ')}</Badge>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        {trip.status === 'IN_TRANSIT' || isLive ? (
          <>
            {isLive ? (
              <Button onClick={pauseTrip} variant="outline" size="lg" className="flex-1 gap-2">
                <Icon icon={Pause} size="sm" /> {t('pauseTrip')} GPS
              </Button>
            ) : (
              <Button onClick={() => setIsLive(true)} size="lg" className="flex-1 gap-2">
                <Icon icon={Play} size="sm" /> Resume GPS
              </Button>
            )}
            <Button onClick={stopTrip} variant="danger" size="lg" className="flex-1">{t('endTrip')}</Button>
          </>
        ) : ['AVAILABLE', 'PARTIALLY_BOOKED', 'FULLY_BOOKED'].includes(trip.status) ? (
          <Button onClick={startTrip} size="lg" fullWidth className="gap-2">
            <Icon icon={Rocket} size="sm" /> {t('startTrip')}
          </Button>
        ) : null}
      </div>

      {/* Live status */}
      {isLive && (
        <div className="card bg-green-50 border-green-200">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-success rounded-full animate-pulse" />
              <span className="font-semibold text-success">Live GPS Active</span>
              <span className="text-sm text-gray-600">Speed: {Math.round(speed)} km/h</span>
            </div>
            {currentPos && (
              <div className="text-xs text-gray-600">
                <span className="inline-flex items-center gap-1">
                  <Icon icon={MapPin} size="xs" />
                  {currentPos.lat.toFixed(4)}, {currentPos.lng.toFixed(4)}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Map */}
      <div className="card p-0 overflow-hidden">
        <LiveTrackingMap
          fromLat={trip.fromLat}
          fromLng={trip.fromLng}
          toLat={trip.toLat}
          toLng={trip.toLng}
          currentLat={currentPos?.lat}
          currentLng={currentPos?.lng}
          routePoints={route}
          height="500px"
        />
      </div>

      {/* Cargo on this trip */}
      <div className="card">
        <h2 className="font-display text-xl mb-3">Cargo on this Trip ({trip.bookings?.length || 0})</h2>
        {!trip.bookings?.length ? (
          <p className="text-gray-500 text-sm">No bookings yet on this trip.</p>
        ) : (
          <div className="space-y-2">
            {trip.bookings.map((b: any) => (
              <div key={b.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
                <div>
                  <div className="font-medium">{b.sender?.name}</div>
                  <div className="text-sm text-gray-600">
                    {b.cargoWeight} ton • {b.cargoType}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge color="bg-blue-100 text-blue-800">{b.status}</Badge>
                  {b.sender?.phone && (
                    <a href={`tel:${b.sender.phone}`} className="text-primary font-semibold text-sm inline-flex items-center gap-1">
                      <Icon icon={Phone} size="xs" /> Call
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Public tracking link */}
      <div className="card bg-blue-50 border-blue-100">
        <div className="flex items-center gap-2 mb-2">
          <Icon icon={Link2} size="lg" className="text-primary shrink-0" />
          <span className="font-semibold">Public Tracking Link</span>
        </div>
        <div className="flex gap-2 flex-wrap">
          <input
            readOnly
            value={`${window.location.origin}/live/${trip.trackingCode}`}
            className="input flex-1 text-sm"
          />
          <Button
            onClick={() => {
              navigator.clipboard.writeText(`${window.location.origin}/live/${trip.trackingCode}`);
              toast.success('Link copied!');
            }}
            variant="outline"
            size="sm"
          >
            Copy
          </Button>
        </div>
      </div>
    </div>
  );
}
