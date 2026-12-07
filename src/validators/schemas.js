import { z } from 'zod';
export const id = z.coerce.number().int().positive();
export const registerSchema = z.object({ name: z.string().trim().min(2).max(80), email: z.string().trim().email().transform((v) => v.toLowerCase()), password: z.string().min(8).max(128) });
export const loginSchema = z.object({ email: z.string().trim().email().transform((v) => v.toLowerCase()), password: z.string().min(1) });
export const categorySchema = z.object({ name: z.string().trim().min(2) });
export const productSchema = z.object({ name: z.string().trim().min(2), description: z.string().optional(), price: z.coerce.number().positive(), size: z.string().trim().min(1), color: z.string().trim().min(1), stock: z.coerce.number().int().min(0), categoryId: z.coerce.number().int().positive() });
export const customerSchema = z.object({ name: z.string().trim().min(2), email: z.string().email(), password: z.string().min(8) });
export const orderSchema = z.object({ customerId: z.coerce.number().int().positive(), total: z.coerce.number().positive(), status: z.enum(['NEW','PROCESSING','SHIPPED','COMPLETED','CANCELLED']).optional() });
export const orderItemSchema = z.object({ orderId: z.coerce.number().int().positive(), productId: z.coerce.number().int().positive(), quantity: z.coerce.number().int().positive(), price: z.coerce.number().positive() });
