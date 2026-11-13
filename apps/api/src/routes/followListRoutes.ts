import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { followListQuerySchema } from '../validators/follow.js';
import { listFollows } from '../services/followListService.js';

const router = Router();

router.get('/:username/followers', requireAuth, async (req, res) => {
  const viewerId = Number(res.locals.userId);
  const { limit, offset } = validate(followListQuerySchema, req.query);
  const result = await listFollows(viewerId, String(req.params.username), 'followers', { limit, offset });

  return res.status(200).json(result);
});

router.get('/:username/following', requireAuth, async (req, res) => {
  const viewerId = Number(res.locals.userId);
  const { limit, offset } = validate(followListQuerySchema, req.query);
  const result = await listFollows(viewerId, String(req.params.username), 'following', { limit, offset });

  return res.status(200).json(result);
});

export default router;
