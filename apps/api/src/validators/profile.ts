import { z } from 'zod';

const DOMAIN = /^([a-z0-9-]+\.)+[a-z]{2,}$/i;

function isWebsite(value: string): boolean {
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withScheme);
    return (url.protocol === 'http:' || url.protocol === 'https:') && DOMAIN.test(url.hostname);
  } catch {
    return false;
  }
}

export const websiteSchema = z
  .string()
  .trim()
  .max(255, 'لینک حداکثر ۲۵۵ کاراکتر باشد.')
  .refine((value) => value === '' || isWebsite(value), 'نشانی معتبر نیست؛ مثلاً collegegram.ir/name')
  .transform((value) => (value === '' ? null : value))
  .optional();
