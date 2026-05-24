import { create } from 'zustand';
import { Notification } from '../types';

interface NotifState {
  unreadCount: number;
  recent: Notification[];
  setUnreadCount: (n: number) => void;
  addNotification: (n: Notification) => void;
  setRecent: (n: Notification[]) => void;
}

export const useNotifStore = create<NotifState>((set) => ({
  unreadCount: 0,
  recent: [],
  setUnreadCount: (n) => set({ unreadCount: n }),
  addNotification: (n) =>
    set((s) => ({
      unreadCount: s.unreadCount + 1,
      recent: [n, ...s.recent].slice(0, 20),
    })),
  setRecent: (n) => set({ recent: n }),
}));
