import { useEffect, useRef } from 'react';
import L from 'leaflet';

interface Props {
  fromLat: number;
  fromLng: number;
  toLat: number;
  toLng: number;
  currentLat?: number | null;
  currentLng?: number | null;
  routePoints?: Array<{ latitude: number; longitude: number }>;
  height?: string;
  isHalted?: boolean;
}

// Fix Leaflet's default icon issue with bundlers by providing custom icons.
const fromIcon = L.divIcon({
  className: '',
  html: '<div style="background:#22C55E;width:14px;height:14px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,.3)"></div>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

const toIcon = L.divIcon({
  className: '',
  html: '<div style="background:#EF4444;width:14px;height:14px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,.3)"></div>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

const truckIcon = (halted: boolean) =>
  L.divIcon({
    className: '',
    html: `<div style="background:${halted ? '#F59E0B' : '#FF6B35'};width:36px;height:36px;border-radius:50%;border:3px solid white;box-shadow:0 4px 12px rgba(255,107,53,.5);display:flex;align-items:center;justify-content:center" class="${halted ? '' : 'truck-marker-pulse'}">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="white"><path d="M1 17h4l1 3h8l1-3h7l1-2v-5l-3-1-2-4H8l-1 2H3l-2 4v6z"/></svg>
    </div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });

export default function LiveTrackingMap({
  fromLat,
  fromLng,
  toLat,
  toLng,
  currentLat,
  currentLng,
  routePoints = [],
  height = '500px',
  isHalted = false,
}: Props) {
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const truckMarkerRef = useRef<L.Marker | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);

  // Init map once
  useEffect(() => {
    if (!mapEl.current || mapRef.current) return;
    const center: [number, number] = [(fromLat + toLat) / 2, (fromLng + toLng) / 2];
    const map = L.map(mapEl.current).setView(center, 6);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    L.marker([fromLat, fromLng], { icon: fromIcon }).addTo(map).bindPopup('Origin');
    L.marker([toLat, toLng], { icon: toIcon }).addTo(map).bindPopup('Destination');

    // Planned route (gray dashed)
    L.polyline(
      [
        [fromLat, fromLng],
        [toLat, toLng],
      ],
      { color: '#9CA3AF', weight: 2, dashArray: '8,8' }
    ).addTo(map);

    const bounds = L.latLngBounds([
      [fromLat, fromLng],
      [toLat, toLng],
    ]);
    map.fitBounds(bounds, { padding: [40, 40] });
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update truck marker / polyline whenever location changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (currentLat != null && currentLng != null) {
      if (!truckMarkerRef.current) {
        truckMarkerRef.current = L.marker([currentLat, currentLng], {
          icon: truckIcon(isHalted),
        }).addTo(map);
      } else {
        truckMarkerRef.current.setLatLng([currentLat, currentLng]);
        truckMarkerRef.current.setIcon(truckIcon(isHalted));
      }
    }

    if (routePoints.length >= 2) {
      const latlngs: [number, number][] = routePoints.map((p) => [p.latitude, p.longitude]);
      if (!polylineRef.current) {
        polylineRef.current = L.polyline(latlngs, {
          color: '#FF6B35',
          weight: 4,
          opacity: 0.85,
        }).addTo(map);
      } else {
        polylineRef.current.setLatLngs(latlngs);
      }
    }
  }, [currentLat, currentLng, routePoints, isHalted]);

  return <div ref={mapEl} style={{ height, width: '100%', borderRadius: 12 }} />;
}
