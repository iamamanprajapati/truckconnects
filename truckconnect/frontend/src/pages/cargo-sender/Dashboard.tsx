import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { bookingService } from '../../services/bookingService';
import { useAuthStore } from '../../store/authStore';
import { formatCurrencyFull } from '../../utils/formatters';
import { FullPageSpinner } from '../../components/ui/Spinner';
import BookingCard from '../../components/shared/BookingCard';
import { Booking } from '../../types';
import { useT } from '../../utils/i18n';
import { EmptyStateIcon, Icon, Bookmark, Package, Search } from '../../components/icons';

export default function SenderDashboard() {
  const t = useT();
  const user = useAuthStore((s) => s.user);

  const { data, isLoading } = useQuery<Booking[]>({
    queryKey: ['myBookings'],
    queryFn: bookingService.myBookings,
  });

  if (isLoading) return <FullPageSpinner />;

  const bookings = data || [];
  const active = bookings.filter((b) => ['PENDING', 'CONFIRMED', 'ADVANCE_PAID'].includes(b.status));
  const inTransit = bookings.filter((b) => b.status === 'IN_TRANSIT');
  const delivered = bookings.filter((b) => b.status === 'DELIVERED');
  const totalSpent = bookings
    .filter((b) => ['ADVANCE_PAID', 'IN_TRANSIT', 'DELIVERED'].includes(b.status))
    .reduce((s, b) => s + b.agreedPrice, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Hi {user?.name?.split(' ')[0]}</h1>
        <p className="text-gray-600">Manage your cargo shipments</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active" value={active.length} color="bg-yellow-50 text-yellow-700" />
        <StatCard label="In Transit" value={inTransit.length} color="bg-blue-50 text-blue-700" />
        <StatCard label="Delivered" value={delivered.length} color="bg-green-50 text-green-700" />
        <StatCard label="Total Spent" value={formatCurrencyFull(totalSpent)} color="bg-purple-50 text-purple-700" />
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <Link to="/search" className="card hover:shadow-elevated transition flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Icon icon={Search} size="lg" className="text-primary" />
          </div>
          <div>
            <div className="font-semibold">{t('searchTrucks')}</div>
            <div className="text-xs text-gray-500">Find trucks on your route</div>
          </div>
        </Link>
        <Link to="/sender/bookings" className="card hover:shadow-elevated transition flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
            <Icon icon={Bookmark} size="lg" className="text-blue-700" />
          </div>
          <div>
            <div className="font-semibold">{t('myBookings')}</div>
            <div className="text-xs text-gray-500">{bookings.length} total</div>
          </div>
        </Link>
      </div>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-2xl">Active Shipments</h2>
          <Link to="/sender/bookings" className="text-sm text-primary font-semibold hover:underline">View all →</Link>
        </div>
        {active.length === 0 && inTransit.length === 0 ? (
          <div className="card text-center py-10">
            <EmptyStateIcon name="package" size="2xl" className="text-gray-300 mx-auto mb-2" />
            <p className="text-gray-600 mb-4">No active shipments. Start by searching trucks.</p>
            <Link to="/search" className="btn-primary inline-flex">Search Trucks</Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-4">
            {[...inTransit, ...active].slice(0, 4).map((b) => (
              <BookingCard key={b.id} booking={b} />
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
