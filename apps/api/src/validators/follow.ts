import { z } from 'zod';

export const followListQuerySchema = z.object({
  limit: z.coerce
    .number()
    .int()
    .min(1, { message: 'limit حداقل 1 است.' })
    .max(50, { message: 'limit حداکثر 50 است.' })
    .default(20),
  offset: z.coerce
    .number()
    .int()
    .min(0, { message: 'offset نمی‌تواند منفی باشد.' })
    .default(0),
});
