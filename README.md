# Clothing Store API — лабораторні роботи 1–2

Навчальний backend інтернет-магазину одягу на Node.js 24 LTS, Express 5, PostgreSQL та Prisma 7.

## Реалізовано

### Лабораторна робота 1
- REST API та CRUD для категорій, товарів, клієнтів, замовлень і позицій замовлення.
- PostgreSQL через Prisma ORM, валідація Zod і централізована обробка помилок.

### Лабораторна робота 2 — рівень 1
- Реєстрація та вхід користувачів.
- Хешування паролів Argon2id.
- JWT access token та middleware автентифікації.
- Ролі USER і ADMIN; захист операцій створення, редагування та видалення.
- Пагінація списку товарів.
- Swagger UI за адресою /api-docs.

## Вимоги
- Node.js 24 LTS
- npm
- PostgreSQL 14+

## Встановлення та запуск
1. Створи базу PostgreSQL з назвою clothing_store.
2. У корені репозиторію виконай:
   ```bash
   npm install
   ```
3. Скопіюй .env.example у .env та вкажи пароль PostgreSQL і секрет JWT. Секрет можна згенерувати командою:
   ```bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```
4. Застосуй міграції та згенеруй Prisma Client:
   ```bash
   npx prisma migrate dev
   npx prisma generate
   ```
5. Запусти сервер:
   ```bash
   npm run dev
   ```
6. Відкрий http://localhost:3000/api та http://localhost:3000/api-docs.

## Створення адміністратора
Публічна реєстрація завжди створює роль USER. Для створення адміністратора виконай:
```bash
npm run admin:create -- admin@example.com StrongPass123 "Admin"
```
Використовуй власний пароль, не приклад із документації.

## Основні endpoints
| Метод | Endpoint | Призначення | Доступ |
|---|---|---|---|
| POST | /api/auth/register | Реєстрація | Публічний |
| POST | /api/auth/login | Вхід | Публічний |
| GET | /api/auth/me | Дані поточного користувача | USER/ADMIN |
| GET | /api/auth/admin | Перевірка ролі | ADMIN |
| GET | /api/products?page=1&limit=10 | Товари з пагінацією | Публічний |
| POST/PUT/DELETE | /api/products | Керування товарами | ADMIN |

Для захищених маршрутів передавай заголовок Authorization: Bearer <JWT>.

## Приклади запитів
Реєстрація:
```bash
curl -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d '{"name":"Anna","email":"anna@example.com","password":"StrongPass123"}'
```
Вхід:
```bash
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d '{"email":"anna@example.com","password":"StrongPass123"}'
```
Пагінація:
```bash
curl "http://localhost:3000/api/products?page=1&limit=5"
```

## Безпека
- Паролі користувачів хешуються Argon2id і не повертаються у відповідях.
- Роль під час реєстрації задається сервером як USER.
- Пароль БД і JWT_SECRET зберігаються лише у .env; не додавай цей файл до GitHub.
