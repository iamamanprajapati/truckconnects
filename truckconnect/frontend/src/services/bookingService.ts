import api from './api';

export const bookingService = {
  create: (data: any) => api.post('/bookings', data).then((r) => r.data),
  myBookings: () => api.get('/bookings/my').then((r) => r.data),
  getBooking: (id: string) => api.get(`/bookings/${id}`).then((r) => r.data),
  accept: (id: string) =>
    api.put(`/bookings/${id}/accept`).then((r) => r.data),
  reject: (id: string, reason?: string) =>
    api.put(`/bookings/${id}/reject`, { reason }).then((r) => r.data),
  cancel: (id: string) =>
    api.put(`/bookings/${id}/cancel`).then((r) => r.data),
  deliver: (id: string) =>
    api.put(`/bookings/${id}/deliver`).then((r) => r.data),
  rate: (id: string, rating: number, comment?: string) =>
    api.post(`/bookings/${id}/rate`, { rating, comment }).then((r) => r.data),
};
