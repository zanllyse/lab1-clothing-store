import { verifyAccessToken } from '../utils/jwt.js';
export function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ error: 'Токен аутентифікації відсутній' });
  try { req.user = verifyAccessToken(header.slice(7)); return next(); }
  catch { return res.status(401).json({ error: 'Недійсний або прострочений токен' }); }
}
