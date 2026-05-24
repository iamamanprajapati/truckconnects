import Badge from './Badge';
import { Icon, BadgeCheck } from '../icons';

export default function VerifiedBadge({ label = 'Verified' }: { label?: string }) {
  return (
    <Badge color="bg-success/10 text-success" className="inline-flex items-center gap-1">
      <Icon icon={BadgeCheck} size="xs" />
      {label}
    </Badge>
  );
}
