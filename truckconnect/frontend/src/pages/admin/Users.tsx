import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { adminService } from '../../services/paymentService';
import { FullPageSpinner } from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';
import { Icon, BadgeCheck } from '../../components/icons';
import { formatPhone, formatDate } from '../../utils/formatters';

export default function AdminUsers() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['adminUsers', filter],
    queryFn: () => adminService.users({ role: filter || undefined, limit: 50 }),
  });

  const verifyMut = useMutation({
    mutationFn: (id: string) => adminService.verifyUser(id),
    onSuccess: () => {
      toast.success('User verified');
      qc.invalidateQueries({ queryKey: ['adminUsers'] });
    },
  });

  const suspendMut = useMutation({
    mutationFn: (id: string) => adminService.suspendUser(id),
    onSuccess: () => {
      toast.success('User status toggled');
      qc.invalidateQueries({ queryKey: ['adminUsers'] });
    },
  });

  if (isLoading) return <FullPageSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl">Users</h1>
        <select
          className="input max-w-xs"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All roles</option>
          <option value="TRUCK_OWNER">Truck Owners</option>
          <option value="CARGO_SENDER">Cargo Senders</option>
          <option value="ADMIN">Admins</option>
        </select>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.items.map((u: any) => (
                <tr key={u.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{u.name}</td>
                  <td className="px-4 py-3 text-gray-600">{formatPhone(u.phone)}</td>
                  <td className="px-4 py-3">
                    <Badge color="bg-gray-100 text-gray-700">{u.role}</Badge>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{u.city}</td>
                  <td className="px-4 py-3 text-gray-600 text-xs">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {u.isVerified && (
                        <Badge color="bg-success/10 text-success" className="inline-flex items-center gap-0.5">
                          <Icon icon={BadgeCheck} size="xs" />
                        </Badge>
                      )}
                      {!u.isActive && <Badge color="bg-danger/10 text-danger">Suspended</Badge>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {!u.isVerified && (
                      <button onClick={() => verifyMut.mutate(u.id)} className="text-xs text-primary font-semibold hover:underline mr-2">Verify</button>
                    )}
                    <button onClick={() => suspendMut.mutate(u.id)} className="text-xs text-danger font-semibold hover:underline">
                      {u.isActive ? 'Suspend' : 'Restore'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
