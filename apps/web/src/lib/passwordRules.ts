export const PASSWORD_MAX = 32;

export const passwordRules = [
  { id: 'length', label: '۸ تا ۳۲ کاراکتر', test: (v: string) => v.length >= 8 && v.length <= PASSWORD_MAX },
  { id: 'lower', label: 'حداقل یک حرف کوچک انگلیسی', test: (v: string) => /[a-z]/.test(v) },
  { id: 'upper', label: 'حداقل یک حرف بزرگ انگلیسی', test: (v: string) => /[A-Z]/.test(v) },
  { id: 'digit', label: 'حداقل یک عدد', test: (v: string) => /[0-9]/.test(v) },
  { id: 'symbol', label: 'حداقل یک نماد (مثل ! @ #)', test: (v: string) => /[^A-Za-z0-9\s]/.test(v) },
];

export const isPasswordValid = (v: string) => passwordRules.every((rule) => rule.test(v));