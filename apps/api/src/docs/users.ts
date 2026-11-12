const errorResponse = (description: string, code: string, message: string) => ({
  description,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ErrorResponse' },
      example: { error: { code, message } },
    },
  },
});

const unauthorized = errorResponse('Missing or invalid token', 'UNAUTHENTICATED', 'ابتدا وارد شوید.');
const userNotFound = errorResponse(
  'The user does not exist, or this user has blocked me',
  'USER_NOT_FOUND',
  'کاربر پیدا نشد.',
);
const forbidden = errorResponse(
  'The account is private and I am not an accepted follower (PRIVATE_ACCOUNT), or I have blocked this user (BLOCKED)',
  'PRIVATE_ACCOUNT',
  'این حساب خصوصی است.',
);
const invalidQuery = errorResponse('limit or offset is invalid', 'VALIDATION_ERROR', 'ورودی‌ها معتبر نیستند.');

const usernameParam = {
  name: 'username',
  in: 'path',
  required: true,
  schema: { type: 'string' },
  example: 'sara_tehrani',
};

const pageParams = (defaultLimit: number) => [
  { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 50, default: defaultLimit } },
  { name: 'offset', in: 'query', schema: { type: 'integer', minimum: 0, default: 0 } },
];

const followListResponse = (description: string) => ({
  description,
  content: {
    'application/json': {
      schema: {
        type: 'object',
        required: ['users', 'hasMore'],
        properties: {
          users: { type: 'array', items: { $ref: '#/components/schemas/FollowListUser' } },
          hasMore: { type: 'boolean', example: false },
        },
      },
    },
  },
});

export const userSchemas = {
  UserProfile: {
    type: 'object',
    required: [
      'id',
      'username',
      'displayName',
      'avatarUrl',
      'bio',
      'website',
      'isPrivate',
      'postsCount',
      'followersCount',
      'followingCount',
    ],
    properties: {
      id: { type: 'integer', example: 2 },
      username: { type: 'string', example: 'sara_tehrani' },
      displayName: { type: 'string', nullable: true, example: 'سارا تهرانی' },
      avatarUrl: { type: 'string', nullable: true, example: '/uploads/avatars/8d2e4f1a-6b7c-4d8e-9f0a-1b2c3d4e5f60.webp' },
      bio: { type: 'string', nullable: true, example: 'طراح محصول و عکاسِ گاهی.' },
      website: { type: 'string', nullable: true, example: 'collegegram.ir/sara_tehrani' },
      isPrivate: { type: 'boolean', example: false },
      postsCount: { type: 'integer', minimum: 0, example: 5 },
      followersCount: { type: 'integer', minimum: 0, example: 7 },
      followingCount: { type: 'integer', minimum: 0, example: 5 },
    },
  },
  Relationship: {
    type: 'object',
    required: ['following', 'followsMe', 'isCloseFriend', 'blockedByMe'],
    properties: {
      following: { type: 'string', enum: ['NONE', 'REQUESTED', 'FOLLOWING'], example: 'FOLLOWING' },
      followsMe: { type: 'boolean', example: true },
      isCloseFriend: { type: 'boolean', example: false },
      blockedByMe: { type: 'boolean', example: false },
    },
  },
  PostTile: {
    type: 'object',
    required: ['id', 'coverUrl', 'mediaCount'],
    properties: {
      id: { type: 'integer', example: 12 },
      coverUrl: { type: 'string', nullable: true, example: '/uploads/posts/4b1f.webp' },
      mediaCount: { type: 'integer', minimum: 0, example: 2 },
    },
  },
  FollowListUser: {
    type: 'object',
    required: ['id', 'username', 'displayName', 'avatarUrl', 'bio', 'following'],
    properties: {
      id: { type: 'integer', example: 3 },
      username: { type: 'string', example: 'ali_kazemi' },
      displayName: { type: 'string', nullable: true, example: 'علی کاظمی' },
      avatarUrl: { type: 'string', nullable: true },
      bio: { type: 'string', nullable: true, example: 'بک‌اند و دوچرخه' },
      following: {
        type: 'string',
        enum: ['NONE', 'REQUESTED', 'FOLLOWING', 'SELF'],
        description: 'My follow status towards this user; SELF is my own row',
        example: 'NONE',
      },
    },
  },
};

export const userPaths = {
  '/users/{username}': {
    get: {
      tags: ['Users'],
      summary: "Get another user's profile and my relationship with them",
      description: 'relationship is null when the username is my own.',
      security: [{ bearerAuth: [] }],
      parameters: [usernameParam],
      responses: {
        200: {
          description: 'The profile with counts and my relationship',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['user', 'relationship'],
                properties: {
                  user: { $ref: '#/components/schemas/UserProfile' },
                  relationship: {
                    allOf: [{ $ref: '#/components/schemas/Relationship' }],
                    nullable: true,
                  },
                },
              },
            },
          },
        },
        401: unauthorized,
        404: userNotFound,
      },
    },
  },
  '/users/{username}/posts': {
    get: {
      tags: ['Users'],
      summary: "One page of a user's posts, newest first",
      description:
        'Close-friends-only posts are included only for the owner and for members of the owner’s close friends.',
      security: [{ bearerAuth: [] }],
      parameters: [usernameParam, ...pageParams(12)],
      responses: {
        200: {
          description: 'A page of posts',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['posts', 'hasMore'],
                properties: {
                  posts: { type: 'array', items: { $ref: '#/components/schemas/PostTile' } },
                  hasMore: { type: 'boolean', example: true },
                },
              },
            },
          },
        },
        400: invalidQuery,
        401: unauthorized,
        403: forbidden,
        404: userNotFound,
      },
    },
  },
  '/users/{username}/followers': {
    get: {
      tags: ['Users'],
      summary: "One page of a user's accepted followers, newest first",
      security: [{ bearerAuth: [] }],
      parameters: [usernameParam, ...pageParams(20)],
      responses: {
        200: followListResponse('A page of followers'),
        400: invalidQuery,
        401: unauthorized,
        403: forbidden,
        404: userNotFound,
      },
    },
  },
  '/users/{username}/following': {
    get: {
      tags: ['Users'],
      summary: 'One page of the accounts a user follows, newest first',
      security: [{ bearerAuth: [] }],
      parameters: [usernameParam, ...pageParams(20)],
      responses: {
        200: followListResponse('A page of followed accounts'),
        400: invalidQuery,
        401: unauthorized,
        403: forbidden,
        404: userNotFound,
      },
    },
  },
};
