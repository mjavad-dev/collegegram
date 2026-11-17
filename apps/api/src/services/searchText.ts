// نرمال‌سازی متن جست‌وجو (فقط سمت جست‌وجو؛ نرمال‌سازی هنگام ساخت تگ دست نخورده).
export function normalizeSearchText(input: string): string {
  return input
    .normalize('NFC')
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .trim()
    .replace(/^#+/, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

// در LIKE کاراکترهای \ و % و _ ویژه‌اند (username می‌تواند _ داشته باشد).
// Postgres به‌صورت پیش‌فرض \ را escape می‌داند.
export function escapeLike(input: string): string {
  return input.replace(/[\\%_]/g, '\\$&');
}
