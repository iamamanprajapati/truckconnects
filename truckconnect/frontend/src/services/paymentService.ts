import api from './api';

export const paymentService = {
  createOrder: (bookingId: string) =>
    api.post('/payments/create-order', { bookingId }).then((r) => r.data),
  verify: (data: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    bookingId: string;
  }) => api.post('/payments/verify', data).then((r) => r.data),
  history: () => api.get('/payments/history').then((r) => r.data),
};

export const notificationService = {
  list: (page = 1, limit = 20) =>
    api.get('/notifications', { params: { page, limit } }).then((r) => r.data),
  markRead: (id: string) => api.put(`/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => api.put('/notifications/read-all').then((r) => r.data),
  unreadCount: () => api.get('/notifications/unread-count').then((r) => r.data),
};

export const adminService = {
  stats: () => api.get('/admin/stats').then((r) => r.data),
  users: (params: any = {}) =>
    api.get('/admin/users', { params }).then((r) => r.data),
  verifyUser: (id: string) =>
    api.put(`/admin/users/${id}/verify`).then((r) => r.data),
  suspendUser: (id: string) =>
    api.put(`/admin/users/${id}/suspend`).then((r) => r.data),
  trips: (params: any = {}) =>
    api.get('/admin/trips', { params }).then((r) => r.data),
  bookings: (params: any = {}) =>
    api.get('/admin/bookings', { params }).then((r) => r.data),
  transactions: (params: any = {}) =>
    api.get('/admin/transactions', { params }).then((r) => r.data),
};
