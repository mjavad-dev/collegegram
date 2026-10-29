import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { AppError, type FieldErrors } from './errors.js';

export function validate<T>(schema: ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data ?? {});
  if (result.success) return result.data;

  const fields: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? 'body');
    if (!fields[key]) fields[key] = issue.message;
  }
  throw new AppError(400, 'VALIDATION_ERROR', 'ورودی‌ها معتبر نیستند.', fields);
}

export function validateBody<T>(schema: ZodType<T>): RequestHandler {
  return (req, res, next) => {
    req.body = validate(schema, req.body);
    next();
  };
}