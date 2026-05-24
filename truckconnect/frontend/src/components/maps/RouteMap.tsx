import { useEffect, useRef } from 'react';
import L from 'leaflet';

interface Props {
  fromLat: number;
  fromLng: number;
  toLat: number;
  toLng: number;
  height?: string;
}

export default function RouteMap({ fromLat, fromLng, toLat, toLng, height = '240px' }: Props) {
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapEl.current || mapRef.current) return;
    const center: [number, number] = [(fromLat + toLat) / 2, (fromLng + toLng) / 2];
    const map = L.map(mapEl.current, { zoomControl: false, attributionControl: false }).setView(center, 6);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);

    const start = L.divIcon({
      className: '',
      html: '<div style="background:#22C55E;width:12px;height:12px;border-radius:50%;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,.3)"></div>',
      iconSize: [12, 12], iconAnchor: [6, 6],
    });
    const end = L.divIcon({
      className: '',
      html: '<div style="background:#EF4444;width:12px;height:12px;border-radius:50%;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,.3)"></div>',
      iconSize: [12, 12], iconAnchor: [6, 6],
    });

    L.marker([fromLat, fromLng], { icon: start }).addTo(map);
    L.marker([toLat, toLng], { icon: end }).addTo(map);
    L.polyline([[fromLat, fromLng], [toLat, toLng]], {
      color: '#FF6B35', weight: 3, dashArray: '6,6',
    }).addTo(map);

    map.fitBounds(L.latLngBounds([[fromLat, fromLng], [toLat, toLng]]), { padding: [20, 20] });
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [fromLat, fromLng, toLat, toLng]);

  return <div ref={mapEl} style={{ height, width: '100%', borderRadius: 12 }} />;
}
