import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { io as connect } from 'socket.io-client';
import app from '../src/app.js';
import { initSocket } from '../src/socket/index.js';
import { generateAccessToken } from '../src/utils/jwt.js';

const httpServer = createServer(app);
const io = initSocket(httpServer);
app.set('io', io);
httpServer.listen(0);
await once(httpServer, 'listening');

const url = `http://localhost:${httpServer.address().port}`;
const clients = [];

after(async () => {
  clients.forEach((client) => client.close());
  await new Promise((resolve) => io.close(resolve));
});

test('Socket.io відхиляє підключення без JWT', async () => {
  const client = connect(url, { auth: {}, reconnection: false });
  clients.push(client);
  const [error] = await once(client, 'connect_error');
  assert.equal(error.message, 'unauthorized');
});

test('авторизовані користувачі отримують оновлення та сповіщення кімнати products', async () => {
  const alice = connect(url, { auth: { token: generateAccessToken(101, 'USER') } });
  const bob = connect(url, { auth: { token: generateAccessToken(102, 'USER') } });
  clients.push(alice, bob);

  await Promise.all([once(alice, 'connect'), once(bob, 'connect')]);

  const aliceUpdate = once(alice, 'product:updated');
  const bobNotification = once(bob, 'notification');
  io.to('products').emit('product:updated', { id: 7, stock: 4 });
  io.to('products').emit('notification', { type: 'product', message: 'Залишок товару оновлено', productId: 7 });

  assert.deepEqual((await aliceUpdate)[0], { id: 7, stock: 4 });
  assert.deepEqual((await bobNotification)[0], { type: 'product', message: 'Залишок товару оновлено', productId: 7 });
});

test('користувач не може приєднатися до адміністративної кімнати', async () => {
  const client = connect(url, { auth: { token: generateAccessToken(103, 'USER') } });
  clients.push(client);
  await once(client, 'connect');
  const result = await client.emitWithAck('room:join', 'admin:orders');
  assert.equal(result.ok, false);
});
