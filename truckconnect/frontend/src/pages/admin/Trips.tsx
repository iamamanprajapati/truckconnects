import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminService } from '../../services/paymentService';
import { FullPageSpinner } from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';
import { TRIP_STATUS_COLORS } from '../../utils/constants';
import { formatDate, formatCurrencyFull } from '../../utils/formatters';

export default function AdminTrips() {
  const [status, setStatus] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['adminTrips', status],
    queryFn: () => adminService.trips({ status: status || undefined, limit: 50 }),
  });

  if (isLoading) return <FullPageSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl">Trips</h1>
        <select className="input max-w-xs" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="AVAILABLE">Available</option>
          <option value="PARTIALLY_BOOKED">Partially Booked</option>
          <option value="IN_TRANSIT">In Transit</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Route</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Departure</th>
                <th className="px-4 py-3">Capacity</th>
                <th className="px-4 py-3">Price/t</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {data?.items.map((t: any) => (
                <tr key={t.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{t.fromCity} → {t.toCity}</td>
                  <td className="px-4 py-3 text-gray-600">{t.owner.name}</td>
                  <td className="px-4 py-3 text-gray-600 text-xs">{formatDate(t.departureDate)}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {t.availableCapacity}/{t.totalCapacity}t
                  </td>
                  <td className="px-4 py-3 font-semibold">{formatCurrencyFull(t.pricePerTon)}</td>
                  <td className="px-4 py-3"><Badge color={TRIP_STATUS_COLORS[t.status]}>{t.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
