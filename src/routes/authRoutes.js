import { Router } from 'express';
import { register, login, getCurrentUser, adminCheck } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';
import validate from '../middleware/validate.js';
import { registerSchema, loginSchema } from '../validators/schemas.js';
const router = Router();
/** @swagger
 * /api/auth/register:
 *   post:
 *     summary: Реєстрація користувача
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name: { type: string, example: Anna }
 *               email: { type: string, format: email, example: anna@example.com }
 *               password: { type: string, minLength: 8, example: StrongPass123 }
 *     responses:
 *       201: { description: Створено користувача і повернуто JWT }
 *       400: { description: Помилка валідації }
 *       409: { description: Email вже використовується }
 */
router.post('/register', validate(registerSchema), register);
/** @swagger
 * /api/auth/login:
 *   post:
 *     summary: Вхід користувача
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       200: { description: Успішний вхід }
 *       401: { description: Невірний email або пароль }
 */
router.post('/login', validate(loginSchema), login);
/** @swagger
 * /api/auth/me:
 *   get:
 *     summary: Дані поточного користувача
 *     tags: [Authentication]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Дані користувача }
 *       401: { description: Токен відсутній або недійсний }
 */
router.get('/me', authenticate, getCurrentUser);
/** @swagger
 * /api/auth/admin:
 *   get:
 *     summary: Перевірка доступу адміністратора
 *     tags: [Authorization]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Доступ дозволено }
 *       403: { description: Недостатньо прав }
 */
router.get('/admin', authenticate, authorize('ADMIN'), adminCheck);
export default router;
