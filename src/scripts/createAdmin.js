import { prisma } from '../db.js';
import { hashPassword } from '../utils/password.js';
const [emailArg, password, ...nameParts] = process.argv.slice(2);
const email = emailArg?.trim().toLowerCase();
const name = nameParts.join(' ').trim() || 'Administrator';
if (!email || !password || password.length < 8) {
  console.error('Використання: npm run admin:create -- admin@example.com StrongPass123 "Admin"');
  process.exitCode = 1;
} else {
  try {
    const admin = await prisma.user.upsert({ where: { email }, update: { name, password: await hashPassword(password), role: 'ADMIN' }, create: { email, name, password: await hashPassword(password), role: 'ADMIN' }, select: { id: true, email: true, name: true, role: true } });
    console.log('Адміністратора створено/оновлено:', admin);
  } catch (error) {
    console.error('Не вдалося створити адміністратора:', error.message);
    process.exitCode = 1;
  } finally { await prisma.$disconnect(); }
}
