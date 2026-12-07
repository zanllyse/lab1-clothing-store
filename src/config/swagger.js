import swaggerJsdoc from 'swagger-jsdoc';
const options = {
  definition: {
    openapi: '3.0.0',
    info: { title: 'Clothing Store API', version: '2.0.0', description: 'API інтернет-магазину одягу з JWT-аутентифікацією та ролями користувачів.' },
    servers: [{ url: 'http://localhost:3000', description: 'Локальний сервер' }],
    components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  },
  apis: ['./src/routes/*.js'],
};
export const swaggerSpecs = swaggerJsdoc(options);
