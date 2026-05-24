import { useQuery } from '@tanstack/react-query';
import { adminService } from '../../services/paymentService';
import { FullPageSpinner } from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';
import { formatCurrencyFull, formatDateTime } from '../../utils/formatters';

export default function AdminTransactions() {
  const { data, isLoading } = useQuery({
    queryKey: ['adminTransactions'],
    queryFn: () => adminService.transactions({ limit: 50 }),
  });

  if (isLoading) return <FullPageSpinner />;

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Transactions</h1>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Route</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {data?.items.map((tx: any) => (
                <tr key={tx.id} className="border-t border-gray-100">
                  <td className="px-4 py-3 font-medium">{tx.user?.name}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {tx.booking?.trip?.fromCity} → {tx.booking?.trip?.toCity}
                  </td>
                  <td className="px-4 py-3 text-gray-600 capitalize">{tx.type}</td>
                  <td className="px-4 py-3">
                    <Badge color={tx.status === 'success' ? 'bg-success/10 text-success' : 'bg-yellow-100 text-yellow-800'}>
                      {tx.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{formatDateTime(tx.createdAt)}</td>
                  <td className="px-4 py-3 text-right font-bold">{formatCurrencyFull(tx.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
