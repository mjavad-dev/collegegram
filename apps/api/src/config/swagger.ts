
import swaggerJsdoc from 'swagger-jsdoc';
import { postPaths, postSchemas } from '../docs/posts.js';
import { profilePaths, profileSchemas } from '../docs/profile.js';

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

    paths: {
      ...postPaths,
      ...profilePaths,
    },

    components: {
      schemas: {
        ...postSchemas,
        ...profileSchemas,
      },
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },

  apis: ['./src/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
