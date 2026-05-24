import api from './api';

export const authService = {
  sendOtp: (phone: string) => api.post('/auth/send-otp', { phone }).then((r) => r.data),

  verifyOtp: (data: {
    phone: string;
    otp: string;
    name?: string;
    role?: 'TRUCK_OWNER' | 'CARGO_SENDER';
    city?: string;
    email?: string;
  }) => api.post('/auth/verify-otp', data).then((r) => r.data),

  refreshToken: (refreshToken: string) =>
    api.post('/auth/refresh-token', { refreshToken }).then((r) => r.data),

  logout: () => api.post('/auth/logout'),

  getMe: () => api.get('/users/me').then((r) => r.data),
  updateMe: (data: any) => api.put('/users/me', data).then((r) => r.data),
  uploadPhoto: (file: File) => {
    const fd = new FormData();
    fd.append('photo', file);
    return api.post('/users/me/photo', fd).then((r) => r.data);
  },
  getPublicProfile: (userId: string) => api.get(`/users/${userId}`).then((r) => r.data),
};
