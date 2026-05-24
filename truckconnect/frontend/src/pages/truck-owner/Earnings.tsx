import { useQuery } from '@tanstack/react-query';
import { bookingService } from '../../services/bookingService';
import { FullPageSpinner } from '../../components/ui/Spinner';
import { formatCurrencyFull, formatDate } from '../../utils/formatters';
import { useT } from '../../utils/i18n';
import { Booking } from '../../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function Earnings() {
  const t = useT();
  const { data, isLoading } = useQuery<Booking[]>({
    queryKey: ['ownerBookings'],
    queryFn: bookingService.myBookings,
  });

  if (isLoading) return <FullPageSpinner />;

  const bookings = (data || []).filter((b) => b.status === 'DELIVERED');
  const totalEarnings = bookings.reduce((s, b) => s + b.agreedPrice, 0);

  const now = new Date();
  const thisMonth = bookings.filter((b) => new Date(b.createdAt).getMonth() === now.getMonth()).reduce((s, b) => s + b.agreedPrice, 0);
  const thisWeek = bookings.filter((b) => (Date.now() - new Date(b.createdAt).getTime()) / 86400000 <= 7).reduce((s, b) => s + b.agreedPrice, 0);

  // Bar chart — last 8 weeks
  const weekData = Array.from({ length: 8 }).map((_, i) => {
    const weekEnd = new Date();
    weekEnd.setDate(weekEnd.getDate() - i * 7);
    const weekStart = new Date(weekEnd);
    weekStart.setDate(weekStart.getDate() - 7);
    const weekTotal = bookings
      .filter((b) => {
        const d = new Date(b.createdAt);
        return d >= weekStart && d < weekEnd;
      })
      .reduce((s, b) => s + b.agreedPrice, 0);
    return {
      week: `W${8 - i}`,
      earnings: Math.round(weekTotal),
    };
  }).reverse();

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">{t('earnings')}</h1>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="card">
          <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Total Earned</div>
          <div className="font-display text-3xl font-bold text-success">{formatCurrencyFull(totalEarnings)}</div>
          <div className="text-xs text-gray-500 mt-1">{bookings.length} deliveries</div>
        </div>
        <div className="card">
          <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">This Month</div>
          <div className="font-display text-3xl font-bold text-primary">{formatCurrencyFull(thisMonth)}</div>
        </div>
        <div className="card">
          <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">This Week</div>
          <div className="font-display text-3xl font-bold">{formatCurrencyFull(thisWeek)}</div>
        </div>
      </div>

      <div className="card">
        <h2 className="font-display text-xl mb-4">Last 8 Weeks</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="week" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={(v) => `₹${v / 1000}k`} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v: any) => formatCurrencyFull(v)} />
              <Bar dataKey="earnings" fill="#FF6B35" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h2 className="font-display text-xl mb-4">Recent Transactions</h2>
        {bookings.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No completed bookings yet</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-2">Route</th>
                  <th className="px-4 py-2">Date</th>
                  <th className="px-4 py-2">Cargo</th>
                  <th className="px-4 py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {bookings.slice(0, 20).map((b) => (
                  <tr key={b.id} className="border-t border-gray-100">
                    <td className="px-4 py-3 font-medium">{b.pickupCity} → {b.dropCity}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(b.createdAt)}</td>
                    <td className="px-4 py-3 text-gray-600">{b.cargoWeight}t {b.cargoType}</td>
                    <td className="px-4 py-3 text-right font-bold text-success">{formatCurrencyFull(b.agreedPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
