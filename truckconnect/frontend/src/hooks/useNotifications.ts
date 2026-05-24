import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { useSocket } from './useSocket';
import { useAuthStore } from '../store/authStore';
import { useNotifStore } from '../store/notificationStore';
import { useLang } from '../utils/i18n';
import { notificationService } from '../services/paymentService';

export function useNotifications() {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const socketRef = useSocket('/notifications');
  const setUnreadCount = useNotifStore((s) => s.setUnreadCount);
  const addNotification = useNotifStore((s) => s.addNotification);
  const lang = useLang((s) => s.lang);

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    notificationService.unreadCount().then((d) => setUnreadCount(d.count)).catch(() => {});
    notificationService
      .list(1, 10)
      .then((d) => useNotifStore.getState().setRecent(d.items))
      .catch(() => {});

    const socket = socketRef.current;
    if (!socket) return;

    socket.on('connect', () => socket.emit('subscribe', { userId: user.id }));
    socket.on('new_notification', (notif: any) => {
      addNotification(notif);
      toast.success(lang === 'hi' ? notif.titleHindi : notif.title, { duration: 4000 });
    });

    return () => {
      socket.off('connect');
      socket.off('new_notification');
    };
  }, [isAuthenticated, user, lang, addNotification, setUnreadCount, socketRef]);
}
