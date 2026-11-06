import { z } from 'zod';

const queryInteger = z
  .string()
  .regex(/^\d+$/, 'باید یک عدد صحیح نامنفی باشد.')
  .transform(Number)
  .pipe(z.number().int());

const queryIntegerWithDefault = (defaultValue: string) =>
  z.preprocess((value) => (value === undefined ? defaultValue : value), queryInteger);

export const listPostsQuerySchema = z.object({
  limit: queryIntegerWithDefault('12').pipe(
    z.number()
      .min(1, { message: 'limit حداقل 1 است.' })
      .max(50, { message: 'limit حداکثر 50 است.' }),
  ),

  offset: queryIntegerWithDefault('0').pipe(
    z.number().min(0, { message: 'offset نمی‌تواند منفی باشد.' }),
  ),
});

export type ListPostsQuery = z.infer<typeof listPostsQuerySchema>;