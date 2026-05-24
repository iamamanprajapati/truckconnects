import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { io } from 'socket.io-client';
import { trackingService } from '../../services/trackingService';
import { FullPageSpinner } from '../../components/ui/Spinner';
import LiveTrackingMap from '../../components/maps/LiveTrackingMap';
import { formatDate, formatEta, formatDistance, truckTypeLabel } from '../../utils/formatters';
import { useT } from '../../utils/i18n';
import { EmptyStateIcon } from '../../components/icons';

export default function PublicTracking() {
  const t = useT();
  const { trackingCode = '' } = useParams();
  const [currentPos, setCurrentPos] = useState<{ lat: number; lng: number } | null>(null);
  const [eta, setEta] = useState<number | null>(null);
  const [distanceLeft, setDistanceLeft] = useState<number | null>(null);
  const [route, setRoute] = useState<Array<{ latitude: number; longitude: number }>>([]);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['publicTrack', trackingCode],
    queryFn: () => trackingService.publicTrack(trackingCode),
    enabled: !!trackingCode,
  });

  // Subscribe via socket
  useEffect(() => {
    if (!data?.trip) return;
    setRoute(data.route || []);
    if (data.location) {
      setCurrentPos({ lat: data.location.latitude, lng: data.location.longitude });
    }
    setEta(data.etaMinutes);
    setDistanceLeft(data.distanceRemainingKm);

    // Get tripId via initial fetch — note: backend exposes trackingCode-only, so we use polling fallback
    const interval = setInterval(() => refetch(), 30000);

    return () => clearInterval(interval);
  }, [data, refetch]);

  if (isLoading) return <FullPageSpinner />;

  if (!data?.trip) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-center px-4">
        <div>
          <EmptyStateIcon name="truck" className="text-gray-300 mx-auto mb-3" />
          <h2 className="font-display text-2xl mb-2">Tracking link expired or invalid</h2>
          <p className="text-gray-600">{t('publicTrackingExpired')}</p>
        </div>
      </div>
    );
  }

  const trip = data.trip;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
      <div className="text-center">
        <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Live Tracking</div>
        <h1 className="font-display text-3xl">{trip.fromCity} → {trip.toCity}</h1>
        <div className="text-sm text-gray-600">
          {truckTypeLabel(trip.truckType)} • {trip.truckNumber} • Driver: {trip.driverName}
        </div>
      </div>

      {eta !== null && (
        <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
          <div className="card text-center">
            <div className="text-xs text-gray-500 uppercase">{t('eta')}</div>
            <div className="font-display text-2xl font-bold text-primary">{formatEta(eta)}</div>
          </div>
          <div className="card text-center">
            <div className="text-xs text-gray-500 uppercase">Distance Left</div>
            <div className="font-display text-2xl font-bold">{distanceLeft ? formatDistance(distanceLeft) : '—'}</div>
          </div>
        </div>
      )}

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

      <div className="text-center text-sm text-gray-500">
        Departed {formatDate(trip.departureDate)} • Expected {formatDate(trip.estimatedArrival)}
      </div>

      <div className="text-center pt-6 border-t border-gray-100">
        <div className="text-xs text-gray-400">Powered by</div>
        <div className="font-display font-bold text-xl text-primary">TruckConnect</div>
        <a href="/" className="text-xs text-primary hover:underline">Download our app →</a>
      </div>
    </div>
  );
}
