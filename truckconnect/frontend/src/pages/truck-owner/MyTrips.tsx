import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { tripService } from '../../services/tripService';
import { FullPageSpinner } from '../../components/ui/Spinner';
import TripCard from '../../components/shared/TripCard';
import { useT } from '../../utils/i18n';
import { useState } from 'react';
import { Trip } from '../../types';
import { EmptyStateIcon } from '../../components/icons';

export default function MyTrips() {
  const t = useT();
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('active');

  const { data, isLoading } = useQuery<Trip[]>({
    queryKey: ['myTrips'],
    queryFn: tripService.myTrips,
  });

  if (isLoading) return <FullPageSpinner />;

  const trips = data || [];
  const filtered = trips.filter((t) => {
    if (filter === 'active') return ['AVAILABLE', 'PARTIALLY_BOOKED', 'FULLY_BOOKED', 'IN_TRANSIT'].includes(t.status);
    if (filter === 'completed') return ['COMPLETED', 'CANCELLED'].includes(t.status);
    return true;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl">{t('myTrips')}</h1>
        <Link to="/owner/post-trip" className="btn-primary">+ {t('postTrip')}</Link>
      </div>

      <div className="flex gap-1 mb-5 bg-white rounded-xl p-1 border border-gray-100 w-fit">
        {(['active', 'completed', 'all'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition ${
              filter === f ? 'bg-primary text-white' : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            {f} ({trips.filter((t) => {
              if (f === 'active') return ['AVAILABLE', 'PARTIALLY_BOOKED', 'FULLY_BOOKED', 'IN_TRANSIT'].includes(t.status);
              if (f === 'completed') return ['COMPLETED', 'CANCELLED'].includes(t.status);
              return true;
            }).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card text-center py-12">
          <EmptyStateIcon name="road" className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 mb-4">{t('noTrips')}</p>
          <Link to="/owner/post-trip" className="btn-primary inline-flex">+ {t('postTrip')}</Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((trip) => (
            <TripCard key={trip.id} trip={trip} showBookButton={false} />
          ))}
        </div>
      )}
    </div>
  );
}
