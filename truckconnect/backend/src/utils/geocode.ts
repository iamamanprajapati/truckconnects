import axios from 'axios';
import logger from './logger';

/**
 * Reverse geocode using Nominatim (OpenStreetMap). Best-effort — silent fail.
 * Set a custom User-Agent per Nominatim Usage Policy.
 */
export async function reverseGeocode(
  lat: number,
  lng: number
): Promise<string | null> {
  try {
    const res = await axios.get('https://nominatim.openstreetmap.org/reverse', {
      params: { lat, lon: lng, format: 'json', zoom: 14 },
      headers: { 'User-Agent': 'TruckConnect/1.0' },
      timeout: 5000,
    });
    return (res.data?.display_name as string) || null;
  } catch (err: any) {
    logger.debug(`Reverse geocode failed: ${err.message}`);
    return null;
  }
}
