const errorResponse = (description: string, code: string, message: string) => ({
  description,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ErrorResponse' },
      example: { error: { code, message } },
    },
  },
});

const profileResponse = (description: string) => ({
  description,
  content: {
    'application/json': {
      schema: {
        type: 'object',
        required: ['profile'],
        properties: { profile: { $ref: '#/components/schemas/Profile' } },
      },
    },
  },
});

const unauthorized = errorResponse('Missing or invalid token', 'UNAUTHENTICATED', 'ابتدا وارد شوید.');

export const profileSchemas = {
  Profile: {
    type: 'object',
    required: ['id', 'username', 'displayName', 'avatarUrl', 'bio', 'website', 'postsCount'],
    properties: {
      id: { type: 'integer', example: 7 },
      username: { type: 'string', example: 'sahar_kh' },
      displayName: { type: 'string', nullable: true, example: 'سحر خمسه' },
      avatarUrl: { type: 'string', nullable: true, example: '/uploads/avatars/8d2e4f1a-6b7c-4d8e-9f0a-1b2c3d4e5f60.webp' },
      bio: { type: 'string', nullable: true, example: 'دانشجوی کامپیوتر' },
      website: { type: 'string', nullable: true, example: 'collegegram.ir/sahar' },
      postsCount: { type: 'integer', minimum: 0, example: 12 },
    },
  },
  ProfilePatch: {
    type: 'object',
    additionalProperties: false,
    properties: {
      displayName: { type: 'string', minLength: 1, maxLength: 50, example: 'سحر خمسه' },
      bio: { type: 'string', maxLength: 150, example: 'دانشجوی کامپیوتر' },
      website: {
        type: 'string',
        maxLength: 255,
        description: 'A domain with an optional path, with or without http(s)://. An empty string removes the link.',
        example: 'collegegram.ir/sahar',
      },
    },
  },
};

export const profilePaths = {
  '/profile/me': {
    get: {
      tags: ['Profile'],
      summary: "Get the signed-in user's profile",
      security: [{ bearerAuth: [] }],
      responses: {
        200: profileResponse('The profile with the number of posts'),
        401: unauthorized,
        404: errorResponse('The user no longer exists', 'PROFILE_NOT_FOUND', 'پروفایل پیدا نشد.'),
      },
    },
    patch: {
      tags: ['Profile'],
      summary: "Update the signed-in user's display name, bio or website",
      description: 'Send only the fields you want to change. The username and the avatar cannot be changed here.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ProfilePatch' } } },
      },
      responses: {
        200: profileResponse('The updated profile'),
        400: {
          description: 'A field is invalid or an unknown field was sent',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              example: {
                error: {
                  code: 'VALIDATION_ERROR',
                  message: 'ورودی‌ها معتبر نیستند.',
                  fields: { website: 'نشانی معتبر نیست؛ مثلاً collegegram.ir/name' },
                },
              },
            },
          },
        },
        401: unauthorized,
        404: errorResponse('The user no longer exists', 'USER_NOT_FOUND', 'User not found'),
      },
    },
  },
  '/profile/me/avatar': {
    put: {
      tags: ['Profile'],
      summary: "Upload or replace the signed-in user's profile photo",
      description:
        'JPEG, PNG or WebP up to 5 MB. The photo is rotated by its EXIF data, resized to at most 512 px and saved as WebP. The previous photo is deleted.',
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              required: ['avatar'],
              properties: { avatar: { type: 'string', format: 'binary' } },
            },
          },
        },
      },
      responses: {
        200: profileResponse('The profile with the new avatarUrl'),
        400: errorResponse('No photo was sent', 'NO_AVATAR', 'یک عکس برای پروفایل انتخاب کن.'),
        401: unauthorized,
        404: errorResponse('The user no longer exists', 'PROFILE_NOT_FOUND', 'پروفایل پیدا نشد.'),
        413: errorResponse('The photo is larger than 5 MB', 'FILE_TOO_LARGE', 'عکس پروفایل حداکثر ۵ مگابایت باشد.'),
        415: errorResponse('The file is not a JPEG, PNG or WebP photo', 'UNSUPPORTED_MEDIA_TYPE', 'فقط عکس jpg، png یا webp قابل قبول است.'),
      },
    },
  },
};
