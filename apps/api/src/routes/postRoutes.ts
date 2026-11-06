import { Router } from 'express';
import type { Request, Response } from 'express';

import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { listPostsQuerySchema } from '../validators/post.js';
import * as postService from '../services/postService.js';

const router = Router();

router.get(
  '/me/posts',
  requireAuth,
  async (req: Request, res: Response) => {
    const { limit, offset } = validate(listPostsQuerySchema, req.query);

    const userId = res.locals.userId as number;

    const result = await postService.listMyPosts(Number(res.locals.userId), {limit, offset});

    return res.status(200).json(result);
  },
);

export default router;
