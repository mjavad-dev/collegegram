import { Router } from 'express';
import type { Request, Response } from 'express';
import { validateBody } from '../middleware/validate.js';
import { registerSchema, type RegisterInput } from '../validators/user.js';
import * as registerService from '../services/registerService.js';

const router = Router();

router.post('/register', validateBody(registerSchema), async (req: Request, res: Response) => {
  const user = await registerService.register(req.body as RegisterInput);
  return res.status(201).json({ data: { user } });
});

export default router;