import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '../../services/paymentService';
import { FullPageSpinner } from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';
import { useLang, useT } from '../../utils/i18n';
import { formatTimeAgo } from '../../utils/formatters';
import { useNotifStore } from '../../store/notificationStore';
import { EmptyStateIcon, NotificationIcon } from '../../components/icons';

export default function Notifications() {
  const t = useT();
  const lang = useLang((s) => s.lang);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationService.list(1, 50),
  });

  const readMut = useMutation({
    mutationFn: (id: string) => notificationService.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const readAllMut = useMutation({
    mutationFn: notificationService.markAllRead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      useNotifStore.getState().setUnreadCount(0);
    },
  });

  if (isLoading) return <FullPageSpinner />;

  const items = data?.items || [];

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl">{t('notifications')}</h1>
        {data?.unreadCount > 0 && (
          <Button onClick={() => readAllMut.mutate()} variant="outline" size="sm">
            Mark all read
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="card text-center py-12">
          <EmptyStateIcon name="bell" className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600">{t('noNotifications')}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((n: any) => (
            <div
              key={n.id}
              onClick={() => !n.isRead && readMut.mutate(n.id)}
              className={`card flex gap-3 cursor-pointer transition ${
                n.isRead ? 'opacity-70' : 'border-primary/30 bg-primary/5'
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <NotificationIcon type={n.type} size="md" className="text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold">{lang === 'hi' ? n.titleHindi : n.title}</div>
                <div className="text-sm text-gray-600">
                  {lang === 'hi' ? n.messageHindi : n.message}
                </div>
                <div className="text-xs text-gray-400 mt-1">{formatTimeAgo(n.createdAt)}</div>
              </div>
              {!n.isRead && <div className="w-2 h-2 bg-primary rounded-full mt-2 shrink-0" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
