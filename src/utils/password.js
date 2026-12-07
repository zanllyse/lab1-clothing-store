import argon2 from 'argon2';
export const hashPassword = (password) => argon2.hash(password, { type: argon2.argon2id });
export const comparePassword = (password, hash) => argon2.verify(hash, password);
