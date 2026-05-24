import { create } from 'zustand';

interface TrackingState {
  isTracking: boolean;
  currentTripId: string | null;
  lastLocation: { lat: number; lng: number; speedKmh: number; address?: string | null } | null;
  etaMinutes: number | null;
  distanceRemainingKm: number | null;
  isHalted: boolean;
  setTracking: (tripId: string) => void;
  stopTracking: () => void;
  setLocation: (loc: any) => void;
  setEta: (eta: number, distance: number) => void;
  setHalted: (halted: boolean) => void;
}

export const useTrackingStore = create<TrackingState>((set) => ({
  isTracking: false,
  currentTripId: null,
  lastLocation: null,
  etaMinutes: null,
  distanceRemainingKm: null,
  isHalted: false,
  setTracking: (tripId) => set({ isTracking: true, currentTripId: tripId }),
  stopTracking: () => set({ isTracking: false, currentTripId: null }),
  setLocation: (loc) => set({ lastLocation: loc }),
  setEta: (etaMinutes, distanceRemainingKm) =>
    set({ etaMinutes, distanceRemainingKm }),
  setHalted: (isHalted) => set({ isHalted }),
}));
