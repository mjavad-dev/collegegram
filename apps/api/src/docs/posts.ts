const errorResponse = (description: string, code: string, message: string) => ({
  description,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ErrorResponse' },
      example: { error: { code, message } },
    },
  },
});

export const postSchemas = {
  ErrorResponse: {
    type: 'object',
    required: ['error'],
    properties: {
      error: {
        type: 'object',
        required: ['code', 'message'],
        properties: {
          code: { type: 'string', example: 'VALIDATION_ERROR' },
          message: { type: 'string', example: 'ورودی‌ها معتبر نیستند.' },
          fields: {
            type: 'object',
            additionalProperties: { type: 'string' },
            example: { caption: 'کپشن حداکثر ۲۲۰۰ کاراکتر باشد.' },
          },
        },
      },
    },
  },
  PostMedia: {
    type: 'object',
    required: ['position', 'url'],
    properties: {
      position: { type: 'integer', minimum: 0, example: 0 },
      url: { type: 'string', example: '/uploads/posts/2f1c9a7e-3b4d-4c8a-9f0e-1a2b3c4d5e6f.webp' },
    },
  },
  PostTile: {
    type: 'object',
    required: ['id', 'coverUrl', 'mediaCount'],
    properties: {
      id: { type: 'integer', example: 42 },
      coverUrl: { type: 'string', nullable: true, example: '/uploads/posts/2f1c9a7e-3b4d-4c8a-9f0e-1a2b3c4d5e6f.webp' },
      mediaCount: { type: 'integer', minimum: 1, example: 3 },
    },
  },
  Post: {
    type: 'object',
    required: ['id', 'caption', 'closeFriendsOnly', 'commentsDisabled', 'createdAt', 'media', 'tags'],
    properties: {
      id: { type: 'integer', example: 42 },
      caption: { type: 'string', nullable: true, example: 'یک روز خوب کنار دریا' },
      closeFriendsOnly: { type: 'boolean', example: false },
      commentsDisabled: { type: 'boolean', example: false },
      createdAt: { type: 'string', format: 'date-time' },
      media: { type: 'array', minItems: 1, maxItems: 10, items: { $ref: '#/components/schemas/PostMedia' } },
      tags: { type: 'array', items: { type: 'string' }, example: ['سفر', 'دریا'] },
    },
  },
};

export const postPaths = {
  '/me/posts': {
    get: {
      tags: ['Posts'],
      summary: "List the signed-in user's posts for the profile grid",
      description: 'Newest first. Use offset to load the next page while hasMore is true.',
      security: [{ bearerAuth: [] }],
      parameters: [
        { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50, default: 12 } },
        { name: 'offset', in: 'query', schema: { type: 'integer', minimum: 0, default: 0 } },
      ],
      responses: {
        200: {
          description: 'One page of posts',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['posts', 'hasMore'],
                properties: {
                  posts: { type: 'array', items: { $ref: '#/components/schemas/PostTile' } },
                  hasMore: { type: 'boolean', example: false },
                },
              },
            },
          },
        },
        400: errorResponse('Invalid limit or offset', 'VALIDATION_ERROR', 'ورودی‌ها معتبر نیستند.'),
        401: errorResponse('Missing or invalid token', 'UNAUTHENTICATED', 'ابتدا وارد شوید.'),
      },
    },
  },
  '/posts': {
    post: {
      tags: ['Posts'],
      summary: 'Create a post with 1 to 10 images',
      description:
        'Images are resized to at most 1440px and stored as WebP. Accepted types: JPEG, PNG, WebP. Each image can be up to 10 MB.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              required: ['media'],
              properties: {
                media: {
                  type: 'array',
                  minItems: 1,
                  maxItems: 10,
                  items: { type: 'string', format: 'binary' },
                },
                caption: { type: 'string', maxLength: 2200, example: 'یک روز خوب کنار دریا' },
                tags: {
                  type: 'string',
                  description: 'Comma or space separated, # is optional. Up to 30 tags.',
                  example: '#سفر, دریا',
                },
                closeFriendsOnly: { type: 'string', enum: ['true', 'false'], default: 'false' },
                commentsDisabled: { type: 'string', enum: ['true', 'false'], default: 'false' },
              },
            },
            encoding: { media: { contentType: 'image/jpeg, image/png, image/webp' } },
          },
        },
      },
      responses: {
        201: {
          description: 'Post created',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['post'],
                properties: { post: { $ref: '#/components/schemas/Post' } },
              },
            },
          },
        },
        400: errorResponse('No image, too many images, or invalid fields', 'NO_MEDIA', 'حداقل یک عکس انتخاب کن.'),
        401: errorResponse('Missing or invalid token', 'UNAUTHENTICATED', 'ابتدا وارد شوید.'),
        413: errorResponse('An image is larger than 10 MB', 'FILE_TOO_LARGE', 'هر عکس حداکثر ۱۰ مگابایت باشد.'),
        415: errorResponse(
          'Not a JPEG, PNG or WebP image',
          'UNSUPPORTED_MEDIA_TYPE',
          'فقط عکس jpg، png یا webp قابل قبول است.',
        ),
      },
    },
  },
};
