import { Router } from 'express';
import type { Request, Response } from 'express';

import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { followRequestParamsSchema } from '../validators/followRequest.js';
import * as followRequestService from '../services/followRequestService.js';

const router = Router();

router.get('/', requireAuth, async (req: Request, res: Response) => {
  const requests = await followRequestService.listMyFollowRequests(Number(res.locals.userId));
  return res.status(200).json({ requests });
});

router.post('/:userId/accept', requireAuth, async (req: Request, res: Response) => {
  const { userId } = validate(followRequestParamsSchema, req.params);
  await followRequestService.acceptMyFollowRequest(Number(res.locals.userId), userId);
  return res.status(200).json({ ok: true });
});

router.delete('/:userId', requireAuth, async (req: Request, res: Response) => {
  const { userId } = validate(followRequestParamsSchema, req.params);
  await followRequestService.rejectMyFollowRequest(Number(res.locals.userId), userId);
  return res.status(200).json({ ok: true });
});

export default router;