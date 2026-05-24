import { Link } from 'react-router-dom';
import { Booking } from '../../types';
import { formatCurrencyFull, formatDate, truckTypeLabel } from '../../utils/formatters';
import { BOOKING_STATUS_COLORS } from '../../utils/constants';
import Badge from '../ui/Badge';
import { Icon, Phone, RouteArrow } from '../icons';

interface Props {
  booking: Booking;
  showActions?: boolean;
  onAccept?: () => void;
  onReject?: () => void;
  onPayAdvance?: () => void;
  onTrack?: () => void;
}

export default function BookingCard({
  booking,
  showActions,
  onAccept,
  onReject,
  onPayAdvance,
  onTrack,
}: Props) {
  const trip = booking.trip;

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 font-semibold text-base">
            <span>{booking.pickupCity}</span>
            <RouteArrow />
            <span>{booking.dropCity}</span>
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {booking.cargoWeight} ton • {booking.cargoType}
          </div>
        </div>
        <Badge color={BOOKING_STATUS_COLORS[booking.status]}>
          {booking.status.replace('_', ' ')}
        </Badge>
      </div>

      {trip && (
        <div className="text-sm text-gray-600 space-y-1 mb-3">
          {trip.truck && (
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Truck:</span>
              <span className="font-medium">{truckTypeLabel(trip.truck.truckType)} • {trip.truck.truckNumber}</span>
            </div>
          )}
          {trip.owner && (
            <div className="flex items-center gap-2">
              <span className="text-gray-500">Driver:</span>
              <span className="font-medium">{trip.owner.name}</span>
              <a
                href={`tel:${trip.owner.phone}`}
                className="text-primary text-xs ml-auto hover:underline inline-flex items-center gap-1"
              >
                <Icon icon={Phone} size="xs" /> Call
              </a>
            </div>
          )}
          {trip.departureDate && (
            <div>
              <span className="text-gray-500">Departure:</span>{' '}
              <span className="font-medium">{formatDate(trip.departureDate)}</span>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div>
          <div className="text-xs text-gray-500">Total</div>
          <div className="font-bold text-lg">{formatCurrencyFull(booking.agreedPrice)}</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-500">Advance</div>
          <div className="font-semibold text-primary">{formatCurrencyFull(booking.advanceAmount)}</div>
        </div>
      </div>

      {showActions && (
        <div className="flex gap-2 mt-4">
          {booking.status === 'PENDING' && onAccept && onReject && (
            <>
              <button onClick={onAccept} className="btn-primary flex-1 h-10 text-sm">Accept</button>
              <button onClick={onReject} className="btn-outline flex-1 h-10 text-sm">Reject</button>
            </>
          )}
          {booking.status === 'CONFIRMED' && onPayAdvance && (
            <button onClick={onPayAdvance} className="btn-primary w-full h-10 text-sm">
              Pay Advance → {formatCurrencyFull(booking.advanceAmount)}
            </button>
          )}
          {['ADVANCE_PAID', 'IN_TRANSIT'].includes(booking.status) && onTrack && (
            <button onClick={onTrack} className="btn-primary w-full h-10 text-sm">Track Live</button>
          )}
          {booking.status === 'DELIVERED' && (
            <Link to={`/sender/bookings/${booking.id}/rate`} className="btn-outline w-full h-10 text-sm flex items-center justify-center">
              Rate Experience
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
