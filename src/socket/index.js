import { Server } from 'socket.io';
import { verifyAccessToken } from '../utils/jwt.js';

export function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      credentials: true,
    },
  });

  // Socket.io handshake: клієнт передає JWT у auth.token.
  io.use((socket, next) => {
    try {
      socket.user = verifyAccessToken(socket.handshake.auth?.token);
      return next();
    } catch {
      return next(new Error('unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    // Особиста кімната для сповіщень конкретного користувача.
    socket.join(`user:${socket.user.userId}`);
    // Кімната каталогу: усі підписані клієнти отримують оновлення товарів.
    socket.join('products');

    socket.on('room:join', (room, ack) => {
      if (room === 'products') {
        socket.join(room);
        ack?.({ ok: true, room });
        return;
      }

      if (room === 'admin:orders' && socket.user.role === 'ADMIN') {
        socket.join(room);
        ack?.({ ok: true, room });
        return;
      }

      ack?.({ ok: false, error: 'Недостатньо прав або невідома кімната' });
    });

    socket.on('room:leave', (room, ack) => {
      if (room === 'products' || (room === 'admin:orders' && socket.user.role === 'ADMIN')) {
        socket.leave(room);
        ack?.({ ok: true, room });
        return;
      }
      ack?.({ ok: false, error: 'Не можна залишити цю кімнату' });
    });
  });

  return io;
}
