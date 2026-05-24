import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { bookingService } from '../../services/bookingService';
import { FullPageSpinner } from '../../components/ui/Spinner';
import { BOOKING_STATUS_COLORS } from '../../utils/constants';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { useT } from '../../utils/i18n';
import { formatCurrencyFull, formatDate, formatTimeAgo } from '../../utils/formatters';
import { Booking } from '../../types';
import { CircleCheck, EmptyStateIcon, Icon, X } from '../../components/icons';

export default function Requests() {
  const t = useT();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery<Booking[]>({
    queryKey: ['ownerBookings'],
    queryFn: bookingService.myBookings,
  });

  const acceptMut = useMutation({
    mutationFn: (id: string) => bookingService.accept(id),
    onSuccess: () => {
      toast.success('Booking accepted!');
      qc.invalidateQueries({ queryKey: ['ownerBookings'] });
      qc.invalidateQueries({ queryKey: ['myTrips'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.error || 'Failed'),
  });

  const rejectMut = useMutation({
    mutationFn: (id: string) => bookingService.reject(id),
    onSuccess: () => {
      toast.success('Booking rejected');
      qc.invalidateQueries({ queryKey: ['ownerBookings'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.error || 'Failed'),
  });

  if (isLoading) return <FullPageSpinner />;

  const bookings = (data || []).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Booking Requests</h1>
      {bookings.length === 0 ? (
        <div className="card text-center py-12">
          <EmptyStateIcon name="inbox" className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600">No booking requests yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b.id} className="card">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-[200px]">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge color={BOOKING_STATUS_COLORS[b.status]}>{b.status}</Badge>
                    <span className="text-xs text-gray-500">{formatTimeAgo(b.createdAt)}</span>
                  </div>
                  <div className="font-bold text-lg">{b.pickupCity} → {b.dropCity}</div>
                  <div className="text-sm text-gray-600">
                    {b.cargoWeight} ton • {b.cargoType}
                  </div>
                  {b.cargoDescription && (
                    <div className="text-sm text-gray-500 italic mt-1">"{b.cargoDescription}"</div>
                  )}
                  {b.trip?.departureDate && (
                    <div className="text-xs text-gray-500 mt-1">
                      Trip date: {formatDate(b.trip.departureDate)}
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <div className="text-2xl font-display font-bold">{formatCurrencyFull(b.agreedPrice)}</div>
                  <div className="text-xs text-gray-500">Advance: {formatCurrencyFull(b.advanceAmount)}</div>
                  {b.sender && (
                    <div className="mt-2 text-sm">
                      <div className="font-semibold">{b.sender.name}</div>
                      <a href={`tel:${b.sender.phone}`} className="text-primary text-xs">
                        +91 {b.sender.phone}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {b.status === 'PENDING' && (
                <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                  <Button onClick={() => acceptMut.mutate(b.id)} loading={acceptMut.isPending} className="flex-1 gap-2">
                    <Icon icon={CircleCheck} size="sm" /> {t('accept')}
                  </Button>
                  <Button onClick={() => rejectMut.mutate(b.id)} loading={rejectMut.isPending} variant="outline" className="flex-1 gap-2">
                    <Icon icon={X} size="sm" /> {t('reject')}
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
