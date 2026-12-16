const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

/** Convert latin digits inside a string to Persian digits. */
export function toFaDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function toEnDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

/**
 * Normalise Persian/Arabic variants so search matches regardless of the
 * keyboard used: Arabic yeh/kaf -> Persian, remove tatweel and diacritics,
 * collapse Arabic-Indic digits.
 */
export function normalizeFa(input: string): string {
  return toEnDigits(input ?? '')
    .replace(/[\u064A\u0649]/g, 'ی')
    .replace(/[\u0643]/g, 'ک')
    .replace(/[\u0629]/g, 'ه')
    .replace(/[\u0623\u0625\u0622]/g, 'ا')
    .replace(/[\u0640]/g, '')
    .replace(/[\u064B-\u0652\u0670]/g, '')
    .replace(/[\u200c]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function faNumber(value: number): string {
  return toFaDigits(new Intl.NumberFormat('en-US').format(value));
}

/** 2450000 -> "۲٬۴۵۰٬۰۰۰" */
export function formatToman(value: number): string {
  const grouped = new Intl.NumberFormat('en-US').format(Math.round(value));
  return toFaDigits(grouped.replace(/,/g, '٬'));
}

export function formatPriceToman(value: number): string {
  return `${formatToman(value)} تومان`;
}

const FA_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

/** Persian (Jalali) calendar date, e.g. «۲۵ آذر ۱۴۰۳» */
export function formatFaDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const parts = new Intl.DateTimeFormat('en-US-u-ca-persian', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    timeZone: 'Asia/Tehran',
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const month = Number(get('month'));
  const year = get('year').replace(/[^0-9]/g, '');
  return `${toFaDigits(get('day'))} ${FA_MONTHS[month - 1] ?? ''} ${toFaDigits(year)}`;
}

export function readingTimeFa(body: string): number {
  const words = body.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}
