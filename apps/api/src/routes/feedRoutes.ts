import { Router } from 'express';
import type { Request, Response } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { feedQuerySchema } from '../validators/post.js';
import * as feedService from '../services/feedService.js';
import { feedLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.get('/feed', requireAuth, feedLimiter, async (req: Request, res: Response) => {
    res.set('Cache-Control', 'private, no-store');

    const { limit, cursor } = validate(feedQuerySchema, req.query);
    const result = await feedService.getFeed(Number(res.locals.userId), { limit, cursor });

    return res.status(200).json(result);
});

export default router;