import api from './api';

export const tripService = {
  search: (filters: any) =>
    api.get('/trips', { params: filters }).then((r) => r.data),
  create: (data: any) => api.post('/trips', data).then((r) => r.data),
  myTrips: () => api.get('/trips/my').then((r) => r.data),
  getTrip: (id: string) => api.get(`/trips/${id}`).then((r) => r.data),
  update: (id: string, data: any) =>
    api.put(`/trips/${id}`, data).then((r) => r.data),
  cancel: (id: string) => api.delete(`/trips/${id}`).then((r) => r.data),
  getBookings: (id: string) =>
    api.get(`/trips/${id}/bookings`).then((r) => r.data),
};

export const truckService = {
  myTrucks: () => api.get('/trucks/my').then((r) => r.data),
  create: (data: any) => api.post('/trucks', data).then((r) => r.data),
  update: (id: string, data: any) =>
    api.put(`/trucks/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/trucks/${id}`).then((r) => r.data),
};
