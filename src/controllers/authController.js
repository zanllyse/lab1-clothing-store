import { prisma } from '../db.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { generateAccessToken } from '../utils/jwt.js';

const safeUser = ({ password, ...user }) => user;

export async function register(req, res) {
  const { name, email, password } = req.validatedBody;
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return res.status(409).json({ error: 'Користувач з таким email вже існує' });
  const user = await prisma.user.create({ data: { name, email, password: await hashPassword(password) } });
  return res.status(201).json({ message: 'Користувача успішно зареєстровано', user: safeUser(user), token: generateAccessToken(user.id, user.role) });
}

export async function login(req, res) {
  const { email, password } = req.validatedBody;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await comparePassword(password, user.password))) return res.status(401).json({ error: 'Невірний email або пароль' });
  return res.json({ message: 'Успішний вхід', user: safeUser(user), token: generateAccessToken(user.id, user.role) });
}

export async function getCurrentUser(req, res) {
  const user = await prisma.user.findUnique({ where: { id: req.user.userId }, select: { id: true, name: true, email: true, role: true, createdAt: true } });
  if (!user) return res.status(404).json({ error: 'Користувача не знайдено' });
  return res.json({ user });
}

export function adminCheck(req, res) { return res.json({ message: 'Доступ дозволено', user: req.user }); }
