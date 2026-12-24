// تحويل الأرقام إلى كلمات عربية مشكولة حتى ينطقها محرك الصوت.
const ONES = ['صِفْر', 'وَاحِد', 'اِثْنَان', 'ثَلَاثَة', 'أَرْبَعَة', 'خَمْسَة', 'سِتَّة', 'سَبْعَة', 'ثَمَانِيَة', 'تِسْعَة', 'عَشَرَة',
  'أَحَدَ عَشَر', 'اِثْنَا عَشَر', 'ثَلَاثَةَ عَشَر', 'أَرْبَعَةَ عَشَر', 'خَمْسَةَ عَشَر', 'سِتَّةَ عَشَر', 'سَبْعَةَ عَشَر', 'ثَمَانِيَةَ عَشَر', 'تِسْعَةَ عَشَر'];
const TENS = ['', '', 'عِشْرُون', 'ثَلَاثُون', 'أَرْبَعُون', 'خَمْسُون', 'سِتُّون', 'سَبْعُون', 'ثَمَانُون', 'تِسْعُون'];
const HUNDREDS = ['', 'مِائَة', 'مِائَتَان', 'ثَلَاثُمِائَة', 'أَرْبَعُمِائَة', 'خَمْسُمِائَة', 'سِتُّمِائَة', 'سَبْعُمِائَة', 'ثَمَانِمِائَة', 'تِسْعُمِائَة'];
const SCALES = [
  { v: 1e9, one: 'مِلْيَار', two: 'مِلْيَارَان', few: 'مِلْيَارَات', many: 'مِلْيَار' },
  { v: 1e6, one: 'مِلْيُون', two: 'مِلْيُونَان', few: 'مَلَايِين', many: 'مِلْيُون' },
  { v: 1e3, one: 'أَلْف', two: 'أَلْفَان', few: 'آلَاف', many: 'أَلْف' },
];

function below1000(n: number): string[] {
  const parts: string[] = [];
  const h = Math.floor(n / 100), r = n % 100;
  if (h) parts.push(HUNDREDS[h]);
  if (r) {
    if (r < 20) parts.push(ONES[r]);
    else {
      if (r % 10) parts.push(ONES[r % 10]);
      parts.push(TENS[Math.floor(r / 10)]);
    }
  }
  return parts;
}

export function numberToWords(n: number): string {
  if (n === 0) return ONES[0];
  const parts: string[] = [];
  for (const s of SCALES) {
    const c = Math.floor(n / s.v);
    if (!c) continue;
    n -= c * s.v;
    if (c === 1) parts.push(s.one);
    else if (c === 2) parts.push(s.two);
    else parts.push(below1000(c).join(' وَ') + ' ' + (c <= 10 ? s.few : s.many));
  }
  parts.push(...below1000(n));
  return parts.join(' وَ');
}

export const toLatinDigits = (s: string) =>
  s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0));

export function expandNumbers(text: string): string {
  return toLatinDigits(text)
    .replace(/(\d+)\s*[%٪]/g, '$1 بِالْمِائَة')
    .replace(/(\d)\s*[+＋]\s*(?=\d)/g, '$1 زَائِد ')
    .replace(/(\d)\s*[×xX*]\s*(?=\d)/g, '$1 ضَرْب ')
    .replace(/(\d)\s*[÷/]\s*(?=\d)/g, '$1 تَقْسِيم ')
    .replace(/(\d)\s*[-−–]\s*(?=\d)/g, '$1 نَاقِص ')
    .replace(/(\d)\s*=\s*(?=\d)/g, '$1 يُسَاوِي ')
    .replace(/(\d+)[.٫](\d+)/g, (_, a, b) => `${numberToWords(+a)} فَاصِلَة ${numberToWords(+b)}`)
    .replace(/\d+/g, (d) => (d.length > 12 ? [...d].map((c) => ONES[+c]).join(' ') : numberToWords(+d)));
}
