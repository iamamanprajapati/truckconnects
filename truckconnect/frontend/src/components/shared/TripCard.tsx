import { Link } from 'react-router-dom';
import { Trip } from '../../types';
import { formatCurrencyFull, formatDate, formatDistance, truckTypeLabel } from '../../utils/formatters';
import { TRIP_STATUS_COLORS } from '../../utils/constants';
import Badge from '../ui/Badge';
import StarRating from '../ui/StarRating';
import { RouteArrow } from '../icons';

interface Props {
  trip: Trip;
  showBookButton?: boolean;
}

export default function TripCard({ trip, showBookButton = true }: Props) {
  const capacityPercent =
    trip.totalCapacity > 0
      ? Math.round((trip.availableCapacity / trip.totalCapacity) * 100)
      : 0;

  return (
    <Link
      to={`/trips/${trip.id}`}
      className="block bg-white rounded-2xl shadow-card border border-gray-100 p-5 transition-all hover:shadow-elevated hover:-translate-y-0.5"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 text-sm font-medium mb-1">
            <span className="text-gray-900">{trip.fromCity}</span>
            <RouteArrow />
            <span className="text-gray-900">{trip.toCity}</span>
          </div>
          <div className="text-xs text-gray-500">
            {trip.fromState} → {trip.toState} • {formatDistance(trip.distanceKm)}
          </div>
        </div>
        <Badge color={TRIP_STATUS_COLORS[trip.status]}>{trip.status.replace('_', ' ')}</Badge>
      </div>

      {trip.truck && (
        <div className="flex items-center gap-2 mb-3 text-sm">
          <span className="bg-gray-100 px-2 py-1 rounded-md text-xs font-medium text-gray-700">
            {truckTypeLabel(trip.truck.truckType)}
          </span>
          <span className="text-gray-600 text-xs">{trip.truck.truckNumber}</span>
          <span className="text-gray-400">•</span>
          <span className="text-gray-600 text-xs">{trip.truck.bodyType}</span>
        </div>
      )}

      <div className="flex items-center justify-between mb-3 text-sm">
        <div>
          <span className="text-gray-500">Departs:</span>{' '}
          <span className="font-medium">{formatDate(trip.departureDate)}</span>
        </div>
        <div className="text-right">
          <div className="font-display text-2xl font-bold text-primary">
            {formatCurrencyFull(trip.pricePerTon)}
          </div>
          <div className="text-xs text-gray-500">per ton</div>
        </div>
      </div>

      {trip.owner && (
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center">
              {trip.owner.name.charAt(0)}
            </div>
            <div className="text-sm">
              <div className="font-medium">{trip.owner.name}</div>
              <StarRating rating={trip.owner.averageRating || 0} size={12} showNumber />
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-gray-500">Capacity</div>
            <div className="font-bold text-success">
              {trip.availableCapacity} / {trip.totalCapacity} t
            </div>
          </div>
        </div>
      )}

      {/* Capacity bar */}
      <div className="mt-2">
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-success to-primary transition-all"
            style={{ width: `${100 - capacityPercent}%` }}
          />
        </div>
      </div>

      {showBookButton && (
        <button className="btn-primary w-full mt-4 h-11 text-sm">View Details & Book</button>
      )}
    </Link>
  );
}
