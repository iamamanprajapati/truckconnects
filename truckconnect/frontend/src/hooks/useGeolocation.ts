import { useEffect, useRef, useState } from 'react';

export interface GeoPosition {
  lat: number;
  lng: number;
  speedKmh: number;
  accuracy: number;
  timestamp: number;
}

export function useGeolocation(
  enabled: boolean,
  onUpdate?: (pos: GeoPosition) => void
) {
  const [position, setPosition] = useState<GeoPosition | null>(null);
  const [error, setError] = useState<string | null>(null);
  const watchRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) return;
    if (!navigator.geolocation) {
      setError('Geolocation not supported on this device');
      return;
    }

    watchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const next: GeoPosition = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          speedKmh: (pos.coords.speed || 0) * 3.6,
          accuracy: pos.coords.accuracy,
          timestamp: pos.timestamp,
        };
        setPosition(next);
        setError(null);
        onUpdate?.(next);
      },
      (err) => {
        setError(err.message);
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 }
    );

    return () => {
      if (watchRef.current !== null) navigator.geolocation.clearWatch(watchRef.current);
      watchRef.current = null;
    };
  }, [enabled, onUpdate]);

  return { position, error };
}
