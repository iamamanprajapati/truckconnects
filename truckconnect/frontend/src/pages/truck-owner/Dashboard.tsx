import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { tripService } from '../../services/tripService';
import { bookingService } from '../../services/bookingService';
import { useAuthStore } from '../../store/authStore';
import { formatCurrencyFull, formatDate, truckTypeLabel } from '../../utils/formatters';
import Badge from '../../components/ui/Badge';
import { TRIP_STATUS_COLORS, BOOKING_STATUS_COLORS } from '../../utils/constants';
import { FullPageSpinner } from '../../components/ui/Spinner';
import { Trip, Booking } from '../../types';
import {
  EmptyStateIcon,
  Icon,
  IndianRupee,
  Inbox,
  Plus,
  Road,
} from '../../components/icons';
import StarRating from '../../components/ui/StarRating';

export default function OwnerDashboard() {
  const user = useAuthStore((s) => s.user);

  const { data: trips, isLoading: tripsLoading } = useQuery({
    queryKey: ['myTrips'],
    queryFn: tripService.myTrips,
  });

  const { data: bookings, isLoading: bookingsLoading } = useQuery({
    queryKey: ['myBookings'],
    queryFn: bookingService.myBookings,
  });

  if (tripsLoading || bookingsLoading) return <FullPageSpinner />;

  const activeTrips = (trips || []).filter((t: Trip) =>
    ['AVAILABLE', 'PARTIALLY_BOOKED', 'FULLY_BOOKED', 'IN_TRANSIT'].includes(t.status)
  );

  const allBookings = (bookings || []) as Booking[];
  const pendingRequests = allBookings.filter((b) => b.status === 'PENDING');
  const completedThisMonth = allBookings.filter(
    (b) =>
      b.status === 'DELIVERED' &&
      new Date(b.createdAt).getMonth() === new Date().getMonth()
  );
  const monthlyEarnings = completedThisMonth.reduce((s, b) => s + b.agreedPrice, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Hi {user?.name?.split(' ')[0]}</h1>
        <p className="text-gray-600">Here's your business at a glance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Trips" value={activeTrips.length} color="bg-blue-50 text-blue-600" />
        <StatCard label="Pending Requests" value={pendingRequests.length} color="bg-yellow-50 text-yellow-700" />
        <StatCard label="This Month" value={formatCurrencyFull(monthlyEarnings)} color="bg-green-50 text-green-700" />
        <StatCard
          label="Rating"
          value={
            user?.averageRating ? (
              <span className="inline-flex items-center gap-1">
                <StarRating rating={user.averageRating} size={14} showNumber />
              </span>
            ) : (
              'No ratings'
            )
          }
          color="bg-orange-50 text-orange-700"
        />
      </div>

      {/* Quick actions */}
      <div className="grid sm:grid-cols-3 gap-3">
        <Link to="/owner/post-trip" className="card hover:shadow-elevated transition flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Icon icon={Plus} size="lg" className="text-primary" />
          </div>
          <div>
            <div className="font-semibold">Post New Trip</div>
            <div className="text-xs text-gray-500">Add return route</div>
          </div>
        </Link>
        <Link to="/owner/requests" className="card hover:shadow-elevated transition flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-yellow-50 flex items-center justify-center">
            <Icon icon={Inbox} size="lg" className="text-yellow-700" />
          </div>
          <div>
            <div className="font-semibold">View Requests</div>
            <div className="text-xs text-gray-500">{pendingRequests.length} pending</div>
          </div>
        </Link>
        <Link to="/owner/earnings" className="card hover:shadow-elevated transition flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center">
            <Icon icon={IndianRupee} size="lg" className="text-green-700" />
          </div>
          <div>
            <div className="font-semibold">Earnings</div>
            <div className="text-xs text-gray-500">Reports & history</div>
          </div>
        </Link>
      </div>

      {/* Active trips */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-2xl">Active Trips</h2>
          <Link to="/owner/trips" className="text-sm text-primary font-semibold hover:underline">View all →</Link>
        </div>
        {activeTrips.length === 0 ? (
          <div className="card text-center py-10">
            <EmptyStateIcon name="road" size="2xl" className="text-gray-300 mx-auto mb-2" />
            <p className="text-gray-600 mb-4">No active trips. Post one to start earning!</p>
            <Link to="/owner/post-trip" className="btn-primary inline-flex">Post Trip</Link>
          </div>
        ) : (
          <div className="card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-4 py-3">Route</th>
                    <th className="px-4 py-3">Truck</th>
                    <th className="px-4 py-3">Departure</th>
                    <th className="px-4 py-3">Capacity</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {activeTrips.map((t: Trip) => {
                    const pct = t.totalCapacity
                      ? Math.round(((t.totalCapacity - t.availableCapacity) / t.totalCapacity) * 100)
                      : 0;
                    return (
                      <tr key={t.id} className="border-t border-gray-100 hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium">{t.fromCity} → {t.toCity}</td>
                        <td className="px-4 py-3 text-gray-600">{t.truck ? truckTypeLabel(t.truck.truckType) : '—'}</td>
                        <td className="px-4 py-3 text-gray-600">{formatDate(t.departureDate)}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-xs text-gray-600">{pct}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge color={TRIP_STATUS_COLORS[t.status]}>{t.status.replace('_', ' ')}</Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Link to={`/owner/tracking/${t.id}`} className="text-primary font-semibold text-xs hover:underline">
                            Manage →
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Pending requests */}
      <section>
        <h2 className="font-display text-2xl mb-3">Recent Requests</h2>
        {pendingRequests.length === 0 ? (
          <div className="card text-center text-gray-500 py-6">No pending requests</div>
        ) : (
          <div className="space-y-3">
            {pendingRequests.slice(0, 5).map((b) => (
              <div key={b.id} className="card flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold">{b.pickupCity} → {b.dropCity}</div>
                  <div className="text-sm text-gray-600">
                    {b.cargoWeight} ton • {b.cargoType} • {formatCurrencyFull(b.agreedPrice)}
                  </div>
                </div>
                <Badge color={BOOKING_STATUS_COLORS[b.status]}>{b.status}</Badge>
                <Link to="/owner/requests" className="btn-outline h-9 text-sm px-4">Review</Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: any; color: string }) {
  return (
    <div className="card">
      <div className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold mb-3 ${color}`}>{label}</div>
      <div className="font-display text-2xl font-bold">{value}</div>
    </div>
  );
}
