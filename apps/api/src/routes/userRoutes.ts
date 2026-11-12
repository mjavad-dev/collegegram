import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { listPostsQuerySchema } from '../validators/post.js';
import { getUserProfile, listUserPosts } from '../services/userService.js';

const router = Router();

router.get('/:username', requireAuth, async (req, res) => {
  const viewerId = Number(res.locals.userId);
  const result = await getUserProfile(viewerId, String(req.params.username));

  return res.status(200).json(result);
});

router.get('/:username/posts', requireAuth, async (req, res) => {
  const viewerId = Number(res.locals.userId);
  const { limit, offset } = validate(listPostsQuerySchema, req.query);
  const result = await listUserPosts(viewerId, String(req.params.username), { limit, offset });

  return res.status(200).json(result);
});

export default router;
