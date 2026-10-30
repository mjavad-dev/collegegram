import { Router } from 'express';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { otpLimiter } from '../middleware/rateLimit.js';
import * as otpLoginService from '../services/otpLoginService.js';

const router = Router();

const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

const requestSchema = z.object({ email: emailSchema });

const verifySchema = z.object({
  email: emailSchema,
  code: z.string().trim().regex(/^\d{6}$/),
});

function validationError(res: Response) {
  return res.status(400).json({
    error: { code: 'VALIDATION_ERROR', message: 'ورودی نامعتبر است.' },
  });
}

router.post('/otp/request', otpLimiter, async (req: Request, res: Response) => {
  const parsed = requestSchema.safeParse(req.body);
  if (!parsed.success) return validationError(res);

  await otpLoginService.requestCode(parsed.data.email);

  return res.status(200).json({
    expiresInSeconds: otpLoginService.CODE_TTL_SECONDS,
    resendAfterSeconds: otpLoginService.RESEND_AFTER_SECONDS,
  });
});

router.post('/otp/verify', otpLimiter, async (req: Request, res: Response) => {
  const parsed = verifySchema.safeParse(req.body);
  if (!parsed.success) return validationError(res);

  const result = await otpLoginService.verifyCode(parsed.data.email, parsed.data.code);

  return res.status(200).json(result);
});

export default router;
