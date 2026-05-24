import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import {
  Icon,
  LayoutDashboard,
  Plus,
  Truck,
  MessageSquare,
  IndianRupee,
  Search,
  Bookmark,
  Users,
} from '../icons';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

const truckOwnerNav: NavItem[] = [
  { to: '/owner/dashboard', label: 'Dashboard', icon: <Icon icon={LayoutDashboard} size="md" /> },
  { to: '/owner/post-trip', label: 'Post Trip', icon: <Icon icon={Plus} size="md" /> },
  { to: '/owner/trips', label: 'My Trips', icon: <Icon icon={Truck} size="md" /> },
  { to: '/owner/requests', label: 'Requests', icon: <Icon icon={MessageSquare} size="md" /> },
  { to: '/owner/earnings', label: 'Earnings', icon: <Icon icon={IndianRupee} size="md" /> },
];

const cargoSenderNav: NavItem[] = [
  { to: '/sender/dashboard', label: 'Dashboard', icon: <Icon icon={LayoutDashboard} size="md" /> },
  { to: '/search', label: 'Search Trucks', icon: <Icon icon={Search} size="md" /> },
  { to: '/sender/bookings', label: 'My Bookings', icon: <Icon icon={Bookmark} size="md" /> },
];

const adminNav: NavItem[] = [
  { to: '/admin', label: 'Overview', icon: <Icon icon={LayoutDashboard} size="md" /> },
  { to: '/admin/users', label: 'Users', icon: <Icon icon={Users} size="md" /> },
  { to: '/admin/trips', label: 'Trips', icon: <Icon icon={Truck} size="md" /> },
  { to: '/admin/transactions', label: 'Transactions', icon: <Icon icon={IndianRupee} size="md" /> },
];

export default function Sidebar() {
  const role = useAuthStore((s) => s.user?.role);
  const nav =
    role === 'TRUCK_OWNER'
      ? truckOwnerNav
      : role === 'CARGO_SENDER'
        ? cargoSenderNav
        : role === 'ADMIN'
          ? adminNav
          : [];

  if (!nav.length) return null;

  return (
    <aside className="hidden lg:block w-60 shrink-0">
      <nav className="sticky top-20 bg-white rounded-2xl shadow-card border border-gray-100 p-3 space-y-1">
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/admin' || item.to.endsWith('/dashboard')}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${isActive ? 'bg-primary/10 text-primary' : 'text-gray-700 hover:bg-gray-50'}`
            }
          >
            <span className="text-current">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
