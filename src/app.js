import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpecs } from './config/swagger.js';
import authRoutes from './routes/authRoutes.js';
import crudRoutes from './routes/crudRoutes.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));
app.get('/', (req, res) => res.json({ message: 'Clothing Store API працює', docs: '/api-docs' }));
app.get('/api', (req, res) => res.json({
  name: 'Clothing Store API',
  version: '3.0.0',
  resources: ['/api/auth/register', '/api/auth/login', '/api/auth/me', '/api/products', '/api/categories', '/api/customers', '/api/orders', '/api/order-items'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  realtime: 'Socket.io: products, notification',
  documentation: '/api-docs',
}));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs, { explorer: true }));
app.use('/api/auth', authRoutes);
app.use('/api', crudRoutes);
app.use((req, res) => res.status(404).json({ error: 'Маршрут не знайдено' }));
app.use(errorHandler);

export default app;
