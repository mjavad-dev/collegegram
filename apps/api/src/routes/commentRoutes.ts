import { Router } from 'express';
import type { Request, Response } from 'express';

import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';

import {
  listCommentsQuerySchema,
  commentParamsSchema,
} from '../validators/comment.js';

import * as commentService from '../services/commentService.js';

const router = Router();

router.get(
  '/posts/:postId/comments',
  requireAuth,
  async (req: Request, res: Response) => {
    const { postId } = validate(commentParamsSchema, req.params);

    const { limit, offset } = validate(
      listCommentsQuerySchema,
      req.query,
    );

    const result = await commentService.getCommentsByPost(
      postId,
      { limit, offset },
    );

    return res.status(200).json(result);
  },
);

export default router;