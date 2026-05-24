import type { LucideIcon } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { adminService } from '../../services/paymentService';
import { FullPageSpinner } from '../../components/ui/Spinner';
import { formatCurrencyFull } from '../../utils/formatters';
import {
  Icon,
  Users,
  Truck,
  Package,
  Road,
  CircleCheck,
  ClipboardList,
  Wallet,
} from '../../components/icons';

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['adminStats'],
    queryFn: adminService.stats,
  });

  if (isLoading || !stats) return <FullPageSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Admin Overview</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatBlock label="Total Users" value={stats.totalUsers} icon={Users} color="bg-blue-50 text-blue-700" />
        <StatBlock label="Truck Owners" value={stats.truckOwners} icon={Truck} color="bg-orange-50 text-orange-700" />
        <StatBlock label="Cargo Senders" value={stats.cargoSenders} icon={Package} color="bg-purple-50 text-purple-700" />
        <StatBlock label="Total Trucks" value={stats.totalTrucks} icon={Truck} color="bg-yellow-50 text-yellow-700" />
        <StatBlock label="Active Trips" value={stats.activeTrips} icon={Road} color="bg-green-50 text-green-700" />
        <StatBlock label="Completed Trips" value={stats.completedTrips} icon={CircleCheck} color="bg-gray-50 text-gray-700" />
        <StatBlock label="Bookings" value={stats.totalBookings} icon={ClipboardList} color="bg-indigo-50 text-indigo-700" />
        <StatBlock label="Revenue" value={formatCurrencyFull(stats.totalRevenue)} icon={Wallet} color="bg-success/10 text-success" />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <ActionCard href="/admin/users" icon={Users} title="User Management" desc="Verify, suspend users" />
        <ActionCard href="/admin/trips" icon={Road} title="Trip Monitor" desc="View all platform trips" />
        <ActionCard href="/admin/transactions" icon={Wallet} title="Transactions" desc="Payment history & disputes" />
      </div>

      <div className="card">
        <h2 className="font-display text-xl mb-2">Platform Health</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-success/5">
            <div className="text-sm text-success font-semibold mb-1">Conversion Rate</div>
            <div className="font-display text-2xl">
              {stats.totalBookings && stats.totalUsers
                ? `${((stats.totalBookings / stats.totalUsers) * 100).toFixed(1)}%`
                : '—'}
            </div>
            <div className="text-xs text-gray-500">Bookings per user</div>
          </div>
          <div className="p-4 rounded-xl bg-primary/5">
            <div className="text-sm text-primary font-semibold mb-1">Delivery Rate</div>
            <div className="font-display text-2xl">
              {stats.totalBookings
                ? `${((stats.deliveredBookings / stats.totalBookings) * 100).toFixed(1)}%`
                : '—'}
            </div>
            <div className="text-xs text-gray-500">Successful deliveries</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatBlock({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: any;
  icon: LucideIcon;
  color: string;
}) {
  return (
    <div className="card">
      <div className={`inline-flex w-9 h-9 rounded-xl items-center justify-center mb-2 ${color}`}>
        <Icon icon={icon} size="md" />
      </div>
      <div className="text-xs text-gray-500 font-semibold uppercase">{label}</div>
      <div className="font-display text-2xl font-bold">{value}</div>
    </div>
  );
}

function ActionCard({
  href,
  icon,
  title,
  desc,
}: {
  href: string;
  icon: LucideIcon;
  title: string;
  desc: string;
}) {
  return (
    <a href={href} className="card hover:shadow-elevated transition-all hover:-translate-y-0.5 block">
      <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-2">
        <Icon icon={icon} size="lg" className="text-primary" />
      </div>
      <div className="font-semibold">{title}</div>
      <div className="text-xs text-gray-500">{desc}</div>
    </a>
  );
}
