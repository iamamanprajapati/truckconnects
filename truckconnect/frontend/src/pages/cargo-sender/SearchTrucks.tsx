import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { tripService } from '../../services/tripService';
import { FullPageSpinner } from '../../components/ui/Spinner';
import TripCard from '../../components/shared/TripCard';
import { MAJOR_CITIES, TRUCK_TYPES } from '../../utils/constants';
import { useT } from '../../utils/i18n';
import Button from '../../components/ui/Button';
import { EmptyStateIcon } from '../../components/icons';
import { Trip } from '../../types';

export default function SearchTrucks() {
  const t = useT();
  const [searchParams, setSearchParams] = useSearchParams();

  const [from, setFrom] = useState(searchParams.get('from') || '');
  const [to, setTo] = useState(searchParams.get('to') || '');
  const [date, setDate] = useState(searchParams.get('date') || '');
  const [truckType, setTruckType] = useState(searchParams.get('truckType') || '');
  const [minCapacity, setMinCapacity] = useState(searchParams.get('minCapacity') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState<'price' | 'date' | 'rating'>(
    (searchParams.get('sort') as any) || 'date'
  );

  const filters = {
    from: searchParams.get('from') || undefined,
    to: searchParams.get('to') || undefined,
    date: searchParams.get('date') || undefined,
    truckType: searchParams.get('truckType') || undefined,
    minCapacity: searchParams.get('minCapacity') || undefined,
    maxPrice: searchParams.get('maxPrice') || undefined,
    sort: searchParams.get('sort') || undefined,
  };

  const { data, isLoading } = useQuery({
    queryKey: ['searchTrips', filters],
    queryFn: () => tripService.search(filters),
  });

  const applyFilters = () => {
    const next: Record<string, string> = {};
    if (from) next.from = from;
    if (to) next.to = to;
    if (date) next.date = date;
    if (truckType) next.truckType = truckType;
    if (minCapacity) next.minCapacity = minCapacity;
    if (maxPrice) next.maxPrice = maxPrice;
    if (sort) next.sort = sort;
    setSearchParams(next);
  };

  useEffect(() => {
    setFrom(searchParams.get('from') || '');
    setTo(searchParams.get('to') || '');
    setDate(searchParams.get('date') || '');
  }, [searchParams]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <h1 className="font-display text-3xl mb-1">{t('searchTrucksForRoute')}</h1>
      <p className="text-gray-600 mb-6">Find verified trucks heading your way</p>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5 mb-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
          <div>
            <label className="label text-xs">{t('fromCity')}</label>
            <input className="input" list="search-cities" value={from} onChange={(e) => setFrom(e.target.value)} placeholder="From" />
          </div>
          <div>
            <label className="label text-xs">{t('toCity')}</label>
            <input className="input" list="search-cities" value={to} onChange={(e) => setTo(e.target.value)} placeholder="To" />
          </div>
          <div>
            <label className="label text-xs">{t('pickDate')}</label>
            <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <label className="label text-xs">Truck Type</label>
            <select className="input" value={truckType} onChange={(e) => setTruckType(e.target.value)}>
              <option value="">All types</option>
              {TRUCK_TYPES.map((tt) => (
                <option key={tt.value} value={tt.value}>{tt.label}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
          <div>
            <label className="label text-xs">Min Capacity (t)</label>
            <input className="input" type="number" step="0.5" value={minCapacity} onChange={(e) => setMinCapacity(e.target.value)} placeholder="Any" />
          </div>
          <div>
            <label className="label text-xs">Max Price (₹/t)</label>
            <input className="input" type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Any" />
          </div>
          <div>
            <label className="label text-xs">Sort by</label>
            <select className="input" value={sort} onChange={(e) => setSort(e.target.value as any)}>
              <option value="date">Departure date</option>
              <option value="price">Price (low to high)</option>
              <option value="rating">Highest rated</option>
            </select>
          </div>
          <div className="flex items-end">
            <Button onClick={applyFilters} fullWidth>Apply Filters</Button>
          </div>
        </div>
        <datalist id="search-cities">
          {MAJOR_CITIES.map((c) => <option key={c.name} value={c.name} />)}
        </datalist>
      </div>

      {isLoading ? (
        <FullPageSpinner />
      ) : data?.items.length === 0 ? (
        <div className="card text-center py-12">
          <EmptyStateIcon name="search" className="text-gray-300 mx-auto mb-3" />
          <p className="font-display text-2xl mb-2">No trucks found</p>
          <p className="text-gray-600">Try adjusting your filters or check back later. Trucks are added daily.</p>
        </div>
      ) : (
        <>
          <div className="text-sm text-gray-600 mb-3">
            {data?.total} trucks found
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data?.items.map((trip: Trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
