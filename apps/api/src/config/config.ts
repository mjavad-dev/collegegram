
import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'CollegeGram API',
      version: '1.0.0',
      description: 'API documentation for CollegeGram',
    },
    servers: [
      {
        url: 'http://localhost:4000/api',
        description: 'Local development server',
      },
    ],
  },
  apis: ['./src/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
