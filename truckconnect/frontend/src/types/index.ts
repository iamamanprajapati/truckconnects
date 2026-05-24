export type Role = 'TRUCK_OWNER' | 'CARGO_SENDER' | 'ADMIN';

export type TruckType =
  | 'FULL_TRUCK'
  | 'MINI_TRUCK'
  | 'CHHOTA_HAATHI'
  | 'PICKUP'
  | 'TEMPO';

export type TripStatus =
  | 'AVAILABLE'
  | 'PARTIALLY_BOOKED'
  | 'FULLY_BOOKED'
  | 'IN_TRANSIT'
  | 'COMPLETED'
  | 'CANCELLED';

export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'ADVANCE_PAID'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'DISPUTED';

export type PaymentStatus = 'PENDING' | 'ADVANCE_PAID' | 'FULLY_PAID' | 'REFUNDED';

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  role: Role;
  city: string;
  profilePhoto?: string | null;
  isVerified: boolean;
  averageRating: number;
  totalRatings?: number;
}

export interface Truck {
  id: string;
  ownerId: string;
  truckNumber: string;
  truckType: TruckType;
  capacityTons: number;
  bodyType: string;
  photoUrl?: string | null;
  isVerified: boolean;
}

export interface Trip {
  id: string;
  truckId: string;
  ownerId: string;
  fromCity: string;
  fromState: string;
  fromLat: number;
  fromLng: number;
  toCity: string;
  toState: string;
  toLat: number;
  toLng: number;
  distanceKm: number;
  departureDate: string;
  estimatedArrival: string;
  availableCapacity: number;
  totalCapacity: number;
  pricePerTon: number;
  totalPrice?: number | null;
  status: TripStatus;
  trackingCode: string;
  truck?: Truck;
  owner?: User;
  bookings?: Booking[];
  _count?: { bookings: number };
}

export interface Booking {
  id: string;
  tripId: string;
  senderId: string;
  pickupCity: string;
  dropCity: string;
  cargoWeight: number;
  cargoType: string;
  cargoDescription?: string | null;
  agreedPrice: number;
  advanceAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  specialInstructions?: string | null;
  createdAt: string;
  trip?: Trip;
  sender?: User;
  payment?: Transaction | null;
  review?: Review | null;
}

export interface Transaction {
  id: string;
  bookingId: string;
  amount: number;
  type: string;
  status: string;
  createdAt: string;
}

export interface Review {
  id: string;
  bookingId: string;
  reviewerId: string;
  revieweeId: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  titleHindi: string;
  message: string;
  messageHindi: string;
  type: string;
  isRead: boolean;
  data?: any;
  createdAt: string;
}

export interface LocationPoint {
  id: string;
  tripId: string;
  latitude: number;
  longitude: number;
  speedKmh: number;
  address?: string | null;
  isHalted: boolean;
  timestamp: string;
}
