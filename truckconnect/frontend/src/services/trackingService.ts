import api from './api';

export const trackingService = {
  start: (tripId: string) =>
    api.post(`/tracking/start/${tripId}`).then((r) => r.data),
  update: (tripId: string, data: { lat: number; lng: number; speedKmh?: number }) =>
    api.post(`/tracking/update/${tripId}`, data).then((r) => r.data),
  stop: (tripId: string) =>
    api.post(`/tracking/stop/${tripId}`).then((r) => r.data),
  live: (tripId: string) =>
    api.get(`/tracking/live/${tripId}`).then((r) => r.data),
  route: (tripId: string) =>
    api.get(`/tracking/route/${tripId}`).then((r) => r.data),
  publicTrack: (code: string) =>
    api.get(`/tracking/public/${code}`).then((r) => r.data),
};
