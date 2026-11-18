import { Router } from 'express';
import type { Request, Response } from 'express';

import { requireAuth } from '../middleware/requireAuth.js';
import * as notificationService from '../services/notificationService.js';

const router = Router();

router.get('/unread-count', requireAuth, async (req: Request, res: Response) => {
  const unreadCount = await notificationService.getMyUnreadNotificationCount(
    Number(res.locals.userId),
  );

  return res.status(200).json({ unreadCount });
});

export default router;