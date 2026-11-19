import { z } from 'zod';

const queryInteger = z
  .string()
  .regex(/^\d+$/, 'باید یک عدد صحیح نامنفی باشد.')
  .transform(Number)
  .pipe(z.number().int());

const queryIntegerWithDefault = (defaultValue: string) =>
  z.preprocess(
    (value) => (value === undefined ? defaultValue : value),
    queryInteger,
  );

export const listCommentsQuerySchema = z.object({
  limit: queryIntegerWithDefault('10').pipe(
    z.number()
      .min(1, { message: 'limit حداقل 1 است.' })
      .max(50, { message: 'limit حداکثر 50 است.' }),
  ),

  offset: queryIntegerWithDefault('0').pipe(
    z.number().min(0, { message: 'offset نمی‌تواند منفی باشد.' }),
  ),
});

export const commentParamsSchema = z.object({
  postId: z
    .string()
    .regex(/^\d{1,10}$/, 'postId نامعتبر است.')
    .transform(Number)
    .pipe(
      z.number()
        .int()
        .min(1, { message: 'postId باید مثبت باشد.' })
        .max(2_147_483_647, { message: 'postId نامعتبر است.' }),
    ),
});

export type ListCommentsQuery = z.infer<
  typeof listCommentsQuerySchema
>;