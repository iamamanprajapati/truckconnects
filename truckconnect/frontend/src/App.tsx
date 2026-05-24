import { Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Sidebar from './components/layout/Sidebar';
import ProtectedRoute from './components/layout/ProtectedRoute';
import { useNotifications } from './hooks/useNotifications';
import { useAuthStore } from './store/authStore';
import { authService } from './services/authService';

// Pages — public
import Landing from './pages/Landing';
import Register from './pages/auth/Register';
import Login from './pages/auth/Login';
import OtpVerify from './pages/auth/OtpVerify';
import SearchTrucks from './pages/cargo-sender/SearchTrucks';
import TripDetail from './pages/shared/TripDetail';
import PublicTracking from './pages/public/PublicTracking';

// Pages — truck owner
import OwnerDashboard from './pages/truck-owner/Dashboard';
import PostTrip from './pages/truck-owner/PostTrip';
import MyTrips from './pages/truck-owner/MyTrips';
import Requests from './pages/truck-owner/Requests';
import ActiveTracking from './pages/truck-owner/ActiveTracking';
import Earnings from './pages/truck-owner/Earnings';

// Pages — cargo sender
import SenderDashboard from './pages/cargo-sender/Dashboard';
import MyBookings from './pages/cargo-sender/MyBookings';
import TrackCargo from './pages/cargo-sender/TrackCargo';
import PostCargo from './pages/cargo-sender/PostCargo';

// Pages — shared
import Profile from './pages/shared/Profile';
import Notifications from './pages/shared/Notifications';

// Pages — admin
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/Users';
import AdminTrips from './pages/admin/Trips';
import AdminTransactions from './pages/admin/Transactions';
import { EmptyStateIcon } from './components/icons';

function AuthedLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex gap-6">
      <Sidebar />
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}

function PublicLayout({ children }: { children: React.ReactNode }) {
  return <main>{children}</main>;
}

export default function App() {
  useNotifications();

  const { isAuthenticated, setUser } = useAuthStore();

  // Refresh user on mount so we always have latest data (and check session is valid)
  useEffect(() => {
    if (isAuthenticated) {
      authService
        .getMe()
        .then((u) => setUser(u))
        .catch(() => useAuthStore.getState().logout());
    }
  }, [isAuthenticated, setUser]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<PublicLayout><Landing /></PublicLayout>} />
          <Route path="/register" element={<PublicLayout><Register /></PublicLayout>} />
          <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />
          <Route path="/otp-verify" element={<PublicLayout><OtpVerify /></PublicLayout>} />
          <Route path="/search" element={<PublicLayout><SearchTrucks /></PublicLayout>} />
          <Route path="/trips/:tripId" element={<PublicLayout><TripDetail /></PublicLayout>} />
          <Route path="/live/:trackingCode" element={<PublicLayout><PublicTracking /></PublicLayout>} />

          {/* Truck owner */}
          <Route path="/owner/dashboard" element={
            <ProtectedRoute roles={['TRUCK_OWNER']}>
              <AuthedLayout><OwnerDashboard /></AuthedLayout>
            </ProtectedRoute>
          } />
          <Route path="/owner/post-trip" element={
            <ProtectedRoute roles={['TRUCK_OWNER']}>
              <AuthedLayout><PostTrip /></AuthedLayout>
            </ProtectedRoute>
          } />
          <Route path="/owner/trips" element={
            <ProtectedRoute roles={['TRUCK_OWNER']}>
              <AuthedLayout><MyTrips /></AuthedLayout>
            </ProtectedRoute>
          } />
          <Route path="/owner/requests" element={
            <ProtectedRoute roles={['TRUCK_OWNER']}>
              <AuthedLayout><Requests /></AuthedLayout>
            </ProtectedRoute>
          } />
          <Route path="/owner/tracking/:tripId" element={
            <ProtectedRoute roles={['TRUCK_OWNER']}>
              <AuthedLayout><ActiveTracking /></AuthedLayout>
            </ProtectedRoute>
          } />
          <Route path="/owner/earnings" element={
            <ProtectedRoute roles={['TRUCK_OWNER']}>
              <AuthedLayout><Earnings /></AuthedLayout>
            </ProtectedRoute>
          } />

          {/* Cargo sender */}
          <Route path="/sender/dashboard" element={
            <ProtectedRoute roles={['CARGO_SENDER']}>
              <AuthedLayout><SenderDashboard /></AuthedLayout>
            </ProtectedRoute>
          } />
          <Route path="/sender/bookings" element={
            <ProtectedRoute roles={['CARGO_SENDER']}>
              <AuthedLayout><MyBookings /></AuthedLayout>
            </ProtectedRoute>
          } />
          <Route path="/sender/track/:bookingId" element={
            <ProtectedRoute roles={['CARGO_SENDER']}>
              <AuthedLayout><TrackCargo /></AuthedLayout>
            </ProtectedRoute>
          } />
          <Route path="/sender/post-cargo" element={
            <ProtectedRoute roles={['CARGO_SENDER']}>
              <AuthedLayout><PostCargo /></AuthedLayout>
            </ProtectedRoute>
          } />

          {/* Shared protected */}
          <Route path="/profile" element={
            <ProtectedRoute><AuthedLayout><Profile /></AuthedLayout></ProtectedRoute>
          } />
          <Route path="/notifications" element={
            <ProtectedRoute><AuthedLayout><Notifications /></AuthedLayout></ProtectedRoute>
          } />

          {/* Admin */}
          <Route path="/admin" element={
            <ProtectedRoute roles={['ADMIN']}>
              <AuthedLayout><AdminDashboard /></AuthedLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute roles={['ADMIN']}>
              <AuthedLayout><AdminUsers /></AuthedLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/trips" element={
            <ProtectedRoute roles={['ADMIN']}>
              <AuthedLayout><AdminTrips /></AuthedLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/transactions" element={
            <ProtectedRoute roles={['ADMIN']}>
              <AuthedLayout><AdminTransactions /></AuthedLayout>
            </ProtectedRoute>
          } />

          <Route path="*" element={
            <div className="min-h-[60vh] flex items-center justify-center">
              <div className="text-center">
                <EmptyStateIcon name="truck" className="text-gray-300 mx-auto mb-3" />
                <h2 className="font-display text-3xl mb-2">404 — Page Not Found</h2>
                <p className="text-gray-600">The road you took leads nowhere.</p>
                <a href="/" className="btn-primary mt-4 inline-flex">Go Home</a>
              </div>
            </div>
          } />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}
