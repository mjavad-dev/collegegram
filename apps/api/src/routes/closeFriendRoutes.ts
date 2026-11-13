import { Router } from 'express';
import type { Request, Response } from 'express';

import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { closeFriendParamsSchema } from '../validators/closeFriend.js';
import * as closeFriendService from '../services/closeFriendService.js';

const router = Router();

router.get('/', requireAuth, async (req: Request, res: Response) => {
  const closeFriends = await closeFriendService.listMyCloseFriends(Number(res.locals.userId));
  return res.status(200).json({ closeFriends });
});

router.put('/:userId', requireAuth, async (req: Request, res: Response) => {
  const { userId } = validate(closeFriendParamsSchema, req.params);
  await closeFriendService.addMyCloseFriend(Number(res.locals.userId), userId);
  return res.status(200).json({ ok: true });
});

router.delete('/:userId', requireAuth, async (req: Request, res: Response) => {
  const { userId } = validate(closeFriendParamsSchema, req.params);
  await closeFriendService.removeMyCloseFriend(Number(res.locals.userId), userId);
  return res.status(200).json({ ok: true });
});

export default router;