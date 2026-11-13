import { z } from 'zod';

export const closeFriendParamsSchema = z.object({
  userId: z.coerce.number().int().positive(),
});