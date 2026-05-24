import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { authService } from '../../services/authService';
import { truckService } from '../../services/tripService';
import { useAuthStore } from '../../store/authStore';
import { FullPageSpinner } from '../../components/ui/Spinner';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import StarRating from '../../components/ui/StarRating';
import Badge from '../../components/ui/Badge';
import VerifiedBadge from '../../components/ui/VerifiedBadge';
import TruckCard from '../../components/shared/TruckCard';
import { MAJOR_CITIES } from '../../utils/constants';
import { useT } from '../../utils/i18n';
import { formatPhone } from '../../utils/formatters';
import { Truck } from '../../types';

export default function Profile() {
  const t = useT();
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [city, setCity] = useState(user?.city || '');
  const [email, setEmail] = useState(user?.email || '');

  const { data: trucks } = useQuery<Truck[]>({
    queryKey: ['myTrucks'],
    queryFn: truckService.myTrucks,
    enabled: user?.role === 'TRUCK_OWNER',
  });

  const updateMut = useMutation({
    mutationFn: () => authService.updateMe({ name, city, email }),
    onSuccess: (u) => {
      setUser(u);
      setEditing(false);
      toast.success('Profile updated');
    },
    onError: (err: any) => toast.error(err.response?.data?.error || 'Failed'),
  });

  const deleteTruckMut = useMutation({
    mutationFn: (id: string) => truckService.remove(id),
    onSuccess: () => {
      toast.success('Truck deleted');
      qc.invalidateQueries({ queryKey: ['myTrucks'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.error || 'Failed'),
  });

  if (!user) return <FullPageSpinner />;

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="font-display text-3xl">{t('profile')}</h1>

      <div className="card">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-20 h-20 rounded-full bg-primary/10 text-primary font-bold text-3xl flex items-center justify-center">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="font-display text-2xl">{user.name}</h2>
            <div className="text-sm text-gray-600">{formatPhone(user.phone)}</div>
            <div className="flex items-center gap-2 mt-1">
              <Badge color="bg-primary/10 text-primary">{user.role.replace('_', ' ')}</Badge>
              {user.isVerified && <VerifiedBadge />}
            </div>
            {user.averageRating > 0 && (
              <div className="mt-2"><StarRating rating={user.averageRating} showNumber /></div>
            )}
          </div>
        </div>

        {editing ? (
          <div className="space-y-3 pt-5 border-t border-gray-100">
            <Input label={t('name')} value={name} onChange={(e) => setName(e.target.value)} />
            <div>
              <label className="label">{t('city')}</label>
              <input className="input" list="p-cities" value={city} onChange={(e) => setCity(e.target.value)} />
              <datalist id="p-cities">
                {MAJOR_CITIES.map((c) => <option key={c.name} value={c.name} />)}
              </datalist>
            </div>
            <Input label={t('email')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <div className="flex gap-2">
              <Button onClick={() => setEditing(false)} variant="outline">{t('cancel')}</Button>
              <Button onClick={() => updateMut.mutate()} loading={updateMut.isPending}>{t('save')}</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-2 pt-5 border-t border-gray-100">
            <div className="flex justify-between"><span className="text-gray-500 text-sm">City:</span><span className="font-medium">{user.city}</span></div>
            <div className="flex justify-between"><span className="text-gray-500 text-sm">Email:</span><span className="font-medium">{user.email || '—'}</span></div>
            <Button onClick={() => setEditing(true)} variant="outline" className="mt-3">{t('edit')}</Button>
          </div>
        )}
      </div>

      {user.role === 'TRUCK_OWNER' && (
        <div>
          <h2 className="font-display text-2xl mb-3">My Trucks ({trucks?.length || 0})</h2>
          {trucks?.length === 0 ? (
            <div className="card text-center py-8 text-gray-500">No trucks added yet</div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {trucks?.map((tr) => (
                <TruckCard
                  key={tr.id}
                  truck={tr}
                  onDelete={() => {
                    if (confirm(`Delete truck ${tr.truckNumber}?`)) deleteTruckMut.mutate(tr.id);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
