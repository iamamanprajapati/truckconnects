import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Lightbulb,
  Banknote,
  Bell,
  Bookmark,
  CircleCheck,
  CircleDollarSign,
  ClipboardList,
  CreditCard,
  Frown,
  Headphones,
  Heart,
  Inbox,
  IndianRupee,
  Languages,
  Laugh,
  LayoutDashboard,
  Link2,
  LocateFixed,
  Mail,
  MapPin,
  Meh,
  Menu,
  MessageSquare,
  Package,
  Pause,
  Phone,
  Play,
  Plus,
  Road,
  Rocket,
  Search,
  ShieldCheck,
  Smile,
  Truck,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { Icon, type IconSize } from './Icon';

export { Icon };
export type { IconSize };

/** Brand mark — truck in a rounded square */
export function TruckLogo({ size = 'md', className = '' }: { size?: IconSize; className?: string }) {
  return <Icon icon={Truck} size={size} className={className} />;
}

export function RouteArrow({ className = 'text-gray-400' }: { className?: string }) {
  return <Icon icon={ArrowRight} size="sm" className={className} />;
}

const NOTIFICATION_ICON_MAP: Record<string, LucideIcon> = {
  booking_request: Inbox,
  booking_accepted: CircleCheck,
  booking_rejected: X,
  booking_cancelled: X,
  payment_received: Wallet,
  trip_started: Rocket,
  delivered: Package,
  welcome: Smile,
};

export function NotificationIcon({
  type,
  size = 'md',
  className = '',
}: {
  type: string;
  size?: IconSize;
  className?: string;
}) {
  const Lucide = NOTIFICATION_ICON_MAP[type] || Bell;
  return <Icon icon={Lucide} size={size} className={className} />;
}

const TRUCK_TYPE_ICONS: Record<string, LucideIcon> = {
  FULL_TRUCK: Truck,
  MINI_TRUCK: Truck,
  CHHOTA_HAATHI: Truck,
  PICKUP: Truck,
  TEMPO: Package,
};

export function TruckTypeIcon({
  type,
  size = 'sm',
  className = 'text-primary',
}: {
  type: string;
  size?: IconSize;
  className?: string;
}) {
  return <Icon icon={TRUCK_TYPE_ICONS[type] || Truck} size={size} className={className} />;
}

const EMPTY_STATE_ICONS: Record<string, LucideIcon> = {
  truck: Truck,
  package: Package,
  road: Road,
  inbox: Inbox,
  search: Search,
  bell: Bell,
  mail: Mail,
  map: MapPin,
  users: Users,
};

export function EmptyStateIcon({
  name,
  size = '3xl',
  className = 'text-gray-300',
}: {
  name: keyof typeof EMPTY_STATE_ICONS | string;
  size?: IconSize;
  className?: string;
}) {
  const Lucide = EMPTY_STATE_ICONS[name] || Package;
  return <Icon icon={Lucide} size={size} className={className} />;
}

const RATING_ICONS: LucideIcon[] = [Frown, Frown, Meh, Smile, Heart];

export function RatingFaceIcon({
  rating,
  size = '3xl',
  className = 'text-primary',
}: {
  rating: number;
  size?: IconSize;
  className?: string;
}) {
  const idx = Math.min(5, Math.max(1, rating)) - 1;
  return <Icon icon={RATING_ICONS[idx]} size={size} className={className} />;
}

// Re-export commonly used icons for inline use
export {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Lightbulb,
  Banknote,
  Bell,
  Bookmark,
  CircleCheck,
  CircleDollarSign,
  ClipboardList,
  CreditCard,
  Headphones,
  Heart,
  Inbox,
  IndianRupee,
  Languages,
  LayoutDashboard,
  Link2,
  LocateFixed,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Package,
  Pause,
  Phone,
  Play,
  Plus,
  Road,
  Rocket,
  Search,
  ShieldCheck,
  Smile,
  Truck,
  User,
  Users,
  Wallet,
  X,
};
