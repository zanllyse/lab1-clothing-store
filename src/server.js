import { createServer } from 'node:http';
import app from './app.js';
import { initSocket } from './socket/index.js';
import { prisma } from './db.js';

const PORT = process.env.PORT || 3000;
const httpServer = createServer(app);
const io = initSocket(httpServer);
app.set('io', io);

httpServer.listen(PORT, () => {
  console.log(`Сервер запущено: http://localhost:${PORT}`);
  console.log(`Документація API: http://localhost:${PORT}/api-docs`);
});

async function shutdown() {
  await new Promise((resolve) => io.close(resolve));
  await prisma.$disconnect();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
