import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { bookingService } from '../../services/bookingService';
import { FullPageSpinner } from '../../components/ui/Spinner';
import BookingCard from '../../components/shared/BookingCard';
import RatingModal from '../../components/shared/RatingModal';
import { useT } from '../../utils/i18n';
import { Booking } from '../../types';
import { useRazorpay } from '../../hooks/useRazorpay';
import { EmptyStateIcon } from '../../components/icons';
import { useAuthStore } from '../../store/authStore';

export default function MyBookings() {
  const t = useT();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const [tab, setTab] = useState<'active' | 'completed' | 'cancelled'>('active');
  const [rateOpen, setRateOpen] = useState<Booking | null>(null);

  const { data, isLoading } = useQuery<Booking[]>({
    queryKey: ['myBookings'],
    queryFn: bookingService.myBookings,
  });

  const { pay, loading: payLoading } = useRazorpay();

  const rateMut = useMutation({
    mutationFn: ({ id, rating, comment }: { id: string; rating: number; comment: string }) =>
      bookingService.rate(id, rating, comment),
    onSuccess: () => {
      toast.success('Thanks for your feedback!');
      qc.invalidateQueries({ queryKey: ['myBookings'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.error || 'Failed'),
  });

  if (isLoading) return <FullPageSpinner />;

  const bookings = data || [];
  const filtered = bookings.filter((b) => {
    if (tab === 'active') return ['PENDING', 'CONFIRMED', 'ADVANCE_PAID', 'IN_TRANSIT'].includes(b.status);
    if (tab === 'completed') return b.status === 'DELIVERED';
    return b.status === 'CANCELLED';
  });

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">{t('myBookings')}</h1>

      <div className="flex gap-1 mb-5 bg-white rounded-xl p-1 border border-gray-100 w-fit">
        {(['active', 'completed', 'cancelled'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setTab(f)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition ${
              tab === f ? 'bg-primary text-white' : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            {f} ({bookings.filter((b) => {
              if (f === 'active') return ['PENDING', 'CONFIRMED', 'ADVANCE_PAID', 'IN_TRANSIT'].includes(b.status);
              if (f === 'completed') return b.status === 'DELIVERED';
              return b.status === 'CANCELLED';
            }).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card text-center py-12">
          <EmptyStateIcon name="package" className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 mb-4">{t('noBookings')}</p>
          <Link to="/search" className="btn-primary inline-flex">Search Trucks</Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((b) => (
            <BookingCard
              key={b.id}
              booking={b}
              showActions
              onPayAdvance={() => pay(b.id, user!.phone, user!.name, () => qc.invalidateQueries({ queryKey: ['myBookings'] }))}
              onTrack={() => navigate(`/sender/track/${b.id}`)}
            />
          ))}
        </div>
      )}

      {/* Rate */}
      {filtered.some((b) => b.status === 'DELIVERED') && (
        <div className="mt-6">
          <h2 className="font-display text-xl mb-3">Pending Reviews</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {filtered
              .filter((b) => b.status === 'DELIVERED' && !b.review)
              .map((b) => (
                <div key={b.id} className="card flex items-center justify-between">
                  <div>
                    <div className="font-medium">{b.pickupCity} → {b.dropCity}</div>
                    <div className="text-xs text-gray-500">Rate driver experience</div>
                  </div>
                  <button onClick={() => setRateOpen(b)} className="btn-primary text-sm h-9 px-4">Rate</button>
                </div>
              ))}
          </div>
        </div>
      )}

      <RatingModal
        open={!!rateOpen}
        onClose={() => setRateOpen(null)}
        onSubmit={async (rating, comment) => {
          if (rateOpen) await rateMut.mutateAsync({ id: rateOpen.id, rating, comment });
        }}
      />

      {payLoading && (
        <div className="fixed bottom-4 right-4 bg-primary text-white px-4 py-2 rounded-lg shadow-elevated">
          Processing payment...
        </div>
      )}
    </div>
  );
}
