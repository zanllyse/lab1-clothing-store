import jwt from 'jsonwebtoken';
export function generateAccessToken(userId, role) {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '15m' });
}
export const verifyAccessToken = (token) => jwt.verify(token, process.env.JWT_SECRET);
