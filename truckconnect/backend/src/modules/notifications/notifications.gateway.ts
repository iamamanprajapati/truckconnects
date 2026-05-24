import { Namespace } from 'socket.io';
import { AuthedSocket } from '../../config/socket';

export function registerNotificationHandlers(_ns: Namespace, socket: AuthedSocket) {
  socket.on('subscribe', ({ userId }: { userId: string }) => {
    if (!userId) return;
    // Only allow subscribing to your own room
    if (socket.userId && socket.userId !== userId) return;
    socket.join(`user:${userId}`);
    socket.emit('subscribed', { userId });
  });

  if (socket.userId) {
    socket.join(`user:${socket.userId}`);
  }
}
