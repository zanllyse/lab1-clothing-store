import { createServer } from 'node:http';
import app from './app.js';
import { initSocket } from './socket/index.js';
import { prisma } from './db.js';

const PORT = process.env.PORT || 3000;
const httpServer = createServer(app);
const io = initSocket(httpServer);

// Дозволяє контролерам надсилати події через req.app.get('io').
app.set('io', io);

httpServer.listen(PORT, () => {
  console.log(`Сервер запущено: http://localhost:${PORT}`);
  console.log(`Документація API: http://localhost:${PORT}/api-docs`);
});

async function shutdown() {
  io.close();
  await prisma.$disconnect();
  httpServer.close(() => process.exit(0));
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
