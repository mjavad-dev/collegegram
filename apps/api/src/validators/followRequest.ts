import { z } from 'zod';

export const followRequestParamsSchema = z.object({
  userId: z.coerce.number().int().positive(),
});