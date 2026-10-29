import type { ErrorRequestHandler, Request, Response } from 'express';

export type FieldErrors = Record<string, string>;

export class AppError extends Error {
  status: number;
  code: string;
  fields?: FieldErrors | undefined;

  constructor(status: number, code: string, message: string, fields?: FieldErrors) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export function isUniqueViolation(err: unknown, constraint?: string): boolean {
  const e = err as
    | { code?: string; constraint?: string; cause?: { code?: string; constraint?: string } }
    | undefined;
  const pg = e?.cause ?? e;
  if (pg?.code !== '23505') return false;
  return constraint ? pg.constraint === constraint : true;
}

export function notFound(req: Request, res: Response) {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'مسیر پیدا نشد.' } });
}

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    const body: { code: string; message: string; fields?: FieldErrors } = {
      code: err.code,
      message: err.message,
    };
    if (err.fields) body.fields = err.fields;
    res.status(err.status).json({ error: body });
    return;
  }
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: { code: 'BAD_JSON', message: 'بدنه‌ی درخواست JSON معتبر نیست.' } });
    return;
  }
  console.error(err);
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'خطای داخلی سرور.' } });
};