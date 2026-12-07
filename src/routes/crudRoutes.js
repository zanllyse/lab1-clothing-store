import { Router } from 'express';
import { prisma } from '../db.js';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';
import validate from '../middleware/validate.js';
import { hashPassword } from '../utils/password.js';
import { id, categorySchema, productSchema, customerSchema, orderSchema, orderItemSchema } from '../validators/schemas.js';

const router = Router();
const hidePassword = (record) => {
  if (!record || Array.isArray(record)) return record;
  const { password, ...safe } = record;
  return safe;
};

function emitProductEvent(req, event, product, message) {
  const io = req.app.get('io');
  if (!io) return;
  io.to('products').emit(event, product);
  io.to('products').emit('notification', {
    type: 'product',
    message,
    productId: product.id,
    createdAt: new Date().toISOString(),
  });
}

function resourceRoutes({ model, schema, include, hashCustomerPassword = false, paginate = false, hideCustomerPassword = false, realtimeProducts = false }) {
  const resource = Router();

  resource.get('/', async (req, res) => {
    if (!paginate) {
      const data = await model.findMany({ include, orderBy: { id: 'asc' } });
      return res.json(hideCustomerPassword ? data.map(hidePassword) : data);
    }

    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 10, 1), 100);
    const skip = (page - 1) * limit;
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const where = search ? { name: { contains: search, mode: 'insensitive' } } : {};

    const [data, total] = await Promise.all([
      model.findMany({ where, include, skip, take: limit, orderBy: { id: 'asc' } }),
      model.count({ where }),
    ]);

    return res.json({
      data,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit), hasMore: skip + data.length < total },
    });
  });

  resource.get('/:id', async (req, res) => {
    const data = await model.findUnique({ where: { id: id.parse(req.params.id) }, include });
    if (!data) return res.status(404).json({ error: 'Запис не знайдено' });
    return res.json(hideCustomerPassword ? hidePassword(data) : data);
  });

  resource.post('/', authenticate, authorize('ADMIN'), validate(schema), async (req, res) => {
    const data = { ...req.validatedBody };
    if (hashCustomerPassword && data.password) data.password = await hashPassword(data.password);
    const record = await model.create({ data, include });
    if (realtimeProducts) emitProductEvent(req, 'product:created', record, 'Додано новий товар');
    return res.status(201).json(hideCustomerPassword ? hidePassword(record) : record);
  });

  resource.put('/:id', authenticate, authorize('ADMIN'), validate(schema), async (req, res) => {
    const data = { ...req.validatedBody };
    if (hashCustomerPassword && data.password) data.password = await hashPassword(data.password);
    const record = await model.update({ where: { id: id.parse(req.params.id) }, data, include });
    if (realtimeProducts) emitProductEvent(req, 'product:updated', record, 'Інформацію про товар оновлено');
    return res.json(hideCustomerPassword ? hidePassword(record) : record);
  });

  resource.delete('/:id', authenticate, authorize('ADMIN'), async (req, res) => {
    const recordId = id.parse(req.params.id);
    const previous = realtimeProducts ? await model.findUnique({ where: { id: recordId }, select: { id: true, name: true } }) : null;
    await model.delete({ where: { id: recordId } });
    if (realtimeProducts && previous) emitProductEvent(req, 'product:deleted', previous, 'Товар видалено з каталогу');
    return res.json({ message: 'Запис успішно видалено' });
  });

  return resource;
}

router.use('/categories', resourceRoutes({ model: prisma.category, schema: categorySchema }));

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Список товарів з пагінацією
 *     tags: [Products]
 *     parameters:
 *       - { in: query, name: page, schema: { type: integer, minimum: 1, default: 1 } }
 *       - { in: query, name: limit, schema: { type: integer, minimum: 1, maximum: 100, default: 10 } }
 *       - { in: query, name: search, schema: { type: string } }
 *     responses:
 *       200: { description: Список товарів та метадані пагінації }
 */
router.use('/products', resourceRoutes({
  model: prisma.product,
  schema: productSchema,
  include: { category: true },
  paginate: true,
  realtimeProducts: true,
}));

router.use('/customers', resourceRoutes({ model: prisma.customer, schema: customerSchema, hashCustomerPassword: true, hideCustomerPassword: true }));
router.use('/orders', resourceRoutes({
  model: prisma.order,
  schema: orderSchema,
  include: {
    customer: { select: { id: true, name: true, email: true, role: true, createdAt: true } },
    items: { include: { product: true } },
  },
}));
router.use('/order-items', resourceRoutes({ model: prisma.orderItem, schema: orderItemSchema, include: { product: true, order: true } }));

export default router;
