import { Router } from 'express';
import type { Request, Response } from 'express';

import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { exploreQuerySchema, searchQuerySchema } from '../validators/explore.js';
import * as exploreService from '../services/exploreService.js';

const router = Router();

// گرید کاوش: پست‌های قابل‌دیدن، جدیدترین اول، cursor بر اساس id
router.get('/posts', requireAuth, async (req: Request, res: Response) => {
  const { limit, cursor } = validate(exploreQuerySchema, req.query);
  const result = await exploreService.listExplorePosts(Number(res.locals.userId), { limit, cursor });

  return res.status(200).json(result);
});

// گرید یک هشتگ (با همان فیلتر دسترسی)
router.get('/tags/:name/posts', requireAuth, async (req: Request, res: Response) => {
  const { limit, cursor } = validate(exploreQuerySchema, req.query);
  const result = await exploreService.listTagPosts(
    Number(res.locals.userId),
    String(req.params.name),
    { limit, cursor },
  );

  return res.status(200).json(result);
});

router.get('/people', requireAuth, async (req: Request, res: Response) => {
  const { q, limit } = validate(searchQuerySchema, req.query);
  const users = await exploreService.searchPeople(Number(res.locals.userId), q, limit);

  return res.status(200).json({ users });
});

// q خالی = هشتگ‌های پرطرفدار
router.get('/tags', requireAuth, async (req: Request, res: Response) => {
  const { q, limit } = validate(searchQuerySchema, req.query);
  const tags = await exploreService.searchTags(Number(res.locals.userId), q, limit);

  return res.status(200).json({ tags });
});

export default router;
