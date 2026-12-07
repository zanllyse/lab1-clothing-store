# Clothing Store API — лабораторні роботи 1–3

Навчальний backend інтернет-магазину одягу на Node.js 24 LTS, Express 5, PostgreSQL та Prisma 7.

## Реалізовано

### Лабораторна робота 1
- REST API та CRUD для категорій, товарів, клієнтів, замовлень і позицій замовлення.
- PostgreSQL через Prisma ORM, валідація Zod і централізована обробка помилок.

### Лабораторна робота 2 — рівень 1
- Реєстрація та вхід користувачів.
- Хешування паролів Argon2id, JWT access token.
- Middleware автентифікації та авторизації, ролі USER та ADMIN.
- Пагінація списку товарів і Swagger UI.

### Лабораторна робота 3 — рівень 1
- Socket.io 4 для двосторонньої взаємодії в реальному часі.
- JWT-перевірка WebSocket-підключень.
- Кімната каталогу `products` та персональні кімнати `user:<id>`.
- Події товарів `product:created`, `product:updated`, `product:deleted`.
- Базові сповіщення через подію `notification`.
- Індекси PostgreSQL для зв'язків Product, Order та OrderItem.
- Eager loading пов'язаної категорії товару та пагінація списку.
- Конфігурація Render у `render.yaml`, endpoint `/health`.

## Вимоги

- Node.js 24 LTS
- npm
- PostgreSQL 14+

## Встановлення та запуск

1. Створи базу PostgreSQL з назвою `clothing_store`.
2. У корені репозиторію виконай:
   ```bash
   npm install
   ```
3. Скопіюй `.env.example` у `.env` та вкажи пароль PostgreSQL і секрет JWT.
4. Застосуй міграції та згенеруй Prisma Client:
   ```bash
   npx prisma migrate dev
   npx prisma generate
   ```
5. Запусти сервер:
   ```bash
   npm run dev
   ```
6. Відкрий:
   - API: http://localhost:3000/api
   - Swagger: http://localhost:3000/api-docs
   - Health check: http://localhost:3000/health

## Створення адміністратора

Публічна реєстрація завжди створює роль USER. Для створення адміністратора виконай:
```bash
npm run admin:create -- admin@example.com StrongPass123 "Admin"
```

## Socket.io

Клієнт підключається через пакет `socket.io-client` і передає JWT у параметрі `auth.token`:

```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000', {
  auth: { token: 'JWT_ACCESS_TOKEN' },
});

socket.on('product:updated', (product) => console.log('Оновлено товар:', product));
socket.on('notification', (notification) => console.log('Сповіщення:', notification));
```

Після успішного підключення клієнт автоматично приєднується до кімнати `products` та власної кімнати `user:<id>`. Для тестування кімнат доступні події `room:join` і `room:leave`. Кімната `admin:orders` доступна лише ролі ADMIN.

Події каталогу:
- `product:created` — створено товар;
- `product:updated` — змінено товар;
- `product:deleted` — видалено товар;
- `notification` — базове сповіщення про зміну каталогу.

## Перевірка Socket.io

```bash
npm run test:socket
```

## Оптимізація БД

У схемі Prisma додано індекси для колонок зв'язків і сортування. Запит товарів використовує пагінацію, `Promise.all` для паралельного отримання сторінки та загальної кількості, а також `include: { category: true }` для завантаження категорій разом із товарами.

Для перегляду повільних запитів можна встановити `PRISMA_QUERY_LOG=true` у `.env`. У лог потраплятимуть запити, виконання яких тривало щонайменше 100 мс.

## Розгортання на Render

У репозиторії є `render.yaml` для Render Blueprint. Відкрий Render, обери New → Blueprint, підключи цей GitHub-репозиторій і підтверди створення ресурсів. Файл налаштовує безкоштовний Node.js вебсервіс, PostgreSQL, змінну JWT_SECRET та перевірку `/health`.

Після розгортання Render покаже публічну адресу сервісу. Перевір її, відкривши `https://ТВОЯ-АДРЕСА/health`. Безкоштовний PostgreSQL Render має обмежений строк зберігання; умови тарифу потрібно перевірити перед використанням для довготривалого зберігання даних.

## Важливо

- Не додавай `.env` до GitHub.
- Для Socket.io клієнт має використовувати саме пакет `socket.io-client`, а не вбудований браузерний `WebSocket`.
- Реальне розгортання потребує підтвердження Blueprint у твоєму обліковому записі Render.
