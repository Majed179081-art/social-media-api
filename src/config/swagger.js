import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Social Media API',
      version: '1.0.0',
      description: `
🚀 RESTful API متكامل لموقع تواصل اجتماعي

## الميزات:
- 🔐 Authentication (JWT + Refresh Tokens)
- 📝 Posts with images
- 💬 Comments with images
- 👥 Follow System & Custom Feed
- 🔔 Notifications
- 💬 Real-time Chat with Encryption
- 🛡️ Security (Helmet, Rate Limiting, XSS, NoSQL Injection)
      `,
      contact: {
        name: 'Majed Mohamed',
        email: 'majedmohamed196@gmail.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development Server',
      },
      {
        url: process.env.API_URL || 'https://your-app.onrender.com',
        description: 'Production Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            username: { type: 'string' },
            name: { type: 'string' },
            email: { type: 'string' },
            image: { type: 'string' },
            role: { type: 'string', enum: ['user', 'admin'] },
            followersCount: { type: 'number' },
            followingCount: { type: 'number' },
            postsCount: { type: 'number' },
          },
        },
        Post: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            content: { type: 'string' },
            images: { type: 'array', items: { type: 'string' } },
            author: { $ref: '#/components/schemas/User' },
            likesCount: { type: 'number' },
            commentsCount: { type: 'number' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Comment: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            content: { type: 'string' },
            images: { type: 'array', items: { type: 'string' } },
            author: { $ref: '#/components/schemas/User' },
            post: { type: 'string' },
            likesCount: { type: 'number' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.js'],
};

export default swaggerJsdoc(options);