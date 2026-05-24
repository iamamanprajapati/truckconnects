import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { bookingService } from '../../services/bookingService';
import { trackingService } from '../../services/trackingService';
import { useSocket } from '../../hooks/useSocket';
import { FullPageSpinner } from '../../components/ui/Spinner';
import LiveTrackingMap from '../../components/maps/LiveTrackingMap';
import Badge from '../../components/ui/Badge';
import { BOOKING_STATUS_COLORS } from '../../utils/constants';
import { formatEta, formatDistance, formatTimeAgo } from '../../utils/formatters';
import { useT } from '../../utils/i18n';
import { AlertTriangle, Icon, Link2, Phone } from '../../components/icons';

export default function TrackCargo() {
  const t = useT();
  const navigate = useNavigate();
  const { bookingId = '' } = useParams();
  const socketRef = useSocket('/tracking');

  const [currentPos, setCurrentPos] = useState<{ lat: number; lng: number } | null>(null);
  const [speed, setSpeed] = useState(0);
  const [eta, setEta] = useState<number | null>(null);
  const [distanceLeft, setDistanceLeft] = useState<number | null>(null);
  const [isHalted, setIsHalted] = useState(false);
  const [route, setRoute] = useState<Array<{ latitude: number; longitude: number }>>([]);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const { data: booking, isLoading } = useQuery({
    queryKey: ['booking', bookingId],
    queryFn: () => bookingService.getBooking(bookingId),
    enabled: !!bookingId,
  });

  const tripId = booking?.trip?.id;

  // Initial fetch + subscribe to room
  useEffect(() => {
    if (!tripId) return;
    trackingService.live(tripId).then((d) => {
      if (d.location) {
        setCurrentPos({ lat: d.location.latitude, lng: d.location.longitude });
        setSpeed(d.location.speedKmh);
        setIsHalted(d.location.isHalted);
        setLastUpdate(new Date(d.location.timestamp));
      }
      setEta(d.etaMinutes);
      setDistanceLeft(d.distanceRemainingKm);
    }).catch(() => {});

    trackingService.route(tripId).then(setRoute).catch(() => {});

    const sock = socketRef.current;
    if (sock) {
      sock.emit('join_trip_room', { tripId });

      sock.on('location_changed', (data: any) => {
        setCurrentPos({ lat: data.lat, lng: data.lng });
        setSpeed(data.speed || 0);
        setIsHalted(!!data.isHalted);
        setLastUpdate(new Date(data.timestamp));
        setRoute((r) => [...r, { latitude: data.lat, longitude: data.lng }]);
      });
      sock.on('eta_update', (data: any) => {
        setEta(data.etaMinutes);
        setDistanceLeft(data.distanceRemainingKm);
      });
      sock.on('truck_halted', () => {
        setIsHalted(true);
        toast(t('haltAlert'), {
          icon: <Icon icon={AlertTriangle} size="md" className="text-warning" />,
          duration: 6000,
        });
      });
      sock.on('driver_stopped', () => {
        toast.success('Cargo Delivered!');
      });
    }

    return () => {
      sock?.emit('leave_trip_room', { tripId });
      sock?.off('location_changed');
      sock?.off('eta_update');
      sock?.off('truck_halted');
      sock?.off('driver_stopped');
    };
  }, [tripId, socketRef, t]);

  if (isLoading || !booking) return <FullPageSpinner />;

  const trip = booking.trip!;

  const shareLink = () => {
    const url = `${window.location.origin}/live/${trip.trackingCode}`;
    navigator.clipboard.writeText(url);
    toast.success('Tracking link copied!');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <button onClick={() => navigate(-1)} className="text-sm text-gray-600 hover:text-primary mb-1">← Back</button>
          <h1 className="font-display text-2xl">{trip.fromCity} → {trip.toCity}</h1>
          <div className="text-sm text-gray-600">
            {booking.cargoWeight} ton • {booking.cargoType}
          </div>
        </div>
        <Badge color={BOOKING_STATUS_COLORS[booking.status]}>{booking.status.replace('_', ' ')}</Badge>
      </div>

      {/* Status pill */}
      <div className={`card flex items-center justify-between flex-wrap gap-3 ${isHalted ? 'bg-yellow-50 border-yellow-200' : 'bg-green-50 border-green-200'}`}>
        <div className="flex items-center gap-3">
          {isHalted ? (
            <>
              <span className="w-3 h-3 rounded-full bg-warning" />
              <span className="font-semibold text-warning">{t('halted')}</span>
              <span className="text-sm text-gray-700">{t('haltAlert')}</span>
            </>
          ) : (
            <>
              <span className="w-3 h-3 rounded-full bg-success animate-pulse" />
              <span className="font-semibold text-success">{t('moving')}</span>
              <span className="text-sm text-gray-700">{Math.round(speed)} km/h</span>
            </>
          )}
        </div>
        {lastUpdate && (
          <span className="text-xs text-gray-500">
            {t('lastUpdated')}: {formatTimeAgo(lastUpdate)}
          </span>
        )}
      </div>

      {/* ETA & distance */}
      {eta !== null && (
        <div className="grid grid-cols-2 gap-4">
          <div className="card">
            <div className="text-xs text-gray-500 uppercase font-semibold mb-1">{t('eta')}</div>
            <div className="font-display text-3xl font-bold text-primary">{formatEta(eta)}</div>
          </div>
          <div className="card">
            <div className="text-xs text-gray-500 uppercase font-semibold mb-1">{t('distanceRemaining')}</div>
            <div className="font-display text-3xl font-bold">{distanceLeft ? formatDistance(distanceLeft) : '—'}</div>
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
          isHalted={isHalted}
          height="500px"
        />
      </div>

      {/* Driver info */}
      {trip.owner && (
        <div className="card flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary text-lg font-bold flex items-center justify-center">
              {trip.owner.name.charAt(0)}
            </div>
            <div>
              <div className="font-bold">{trip.owner.name}</div>
              <div className="text-xs text-gray-500">
                {trip.truck?.truckNumber}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <a href={`tel:${trip.owner.phone}`} className="btn-outline h-10 text-sm inline-flex items-center gap-2">
              <Icon icon={Phone} size="sm" /> {t('callDriver')}
            </a>
            <button onClick={shareLink} className="btn-primary h-10 text-sm inline-flex items-center gap-2">
              <Icon icon={Link2} size="sm" /> {t('shareTracking')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
