import { Router } from 'express';
import type { Request, Response } from 'express';
import { validateBody } from '../middleware/validate.js';
import {
  registerSchema,
  verifyEmailSchema,
  emailOnlySchema,
  type RegisterInput,
  type VerifyEmailInput,
  type EmailOnlyInput,
} from '../validators/user.js';
import * as registerService from '../services/registerService.js';

const router = Router();

router.post('/register', validateBody(registerSchema), async (req: Request, res: Response) => {
  const user = await registerService.register(req.body as RegisterInput);
  return res.status(201).json({ user });
});

router.post('/verify-email', validateBody(verifyEmailSchema), async (req: Request, res: Response) => {
  const { email, code } = req.body as VerifyEmailInput;
  const user = await registerService.verifyEmail(email, code);
  return res.status(200).json({ user });
});

router.post('/resend-verification', validateBody(emailOnlySchema), async (req: Request, res: Response) => {
  const { email } = req.body as EmailOnlyInput;
  const result = await registerService.resendVerification(email);
  return res.status(200).json(result);
});

export default router;