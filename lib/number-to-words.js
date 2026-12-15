const ONES_M = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
const ONES_F = ['', 'واحدة', 'اثنتان', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثمان', 'تسع'];
const TEENS_M = ['عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
const TEENS_F = ['عشرة', 'إحدى عشرة', 'اثنتا عشرة', 'ثلاث عشرة', 'أربع عشرة', 'خمس عشرة', 'ست عشرة', 'سبع عشرة', 'ثماني عشرة', 'تسع عشرة'];
const TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
const HUNDREDS = ['', 'مئة', 'مئتان', 'ثلاثمئة', 'أربعمئة', 'خمسمئة', 'ستمئة', 'سبعمئة', 'ثمانمئة', 'تسعمئة'];
const SCALES = [null, ['ألف', 'ألفان', 'آلاف', 'ألف'], ['مليون', 'مليونان', 'ملايين', 'مليون'], ['مليار', 'ملياران', 'مليارات', 'مليار']];

export function normalizeDigits(value) {
  return String(value).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
}

function under100(n, feminine, grammaticalCase) {
  const ones = feminine ? ONES_F : ONES_M;
  if (n < 10) {
    if (n === 2 && grammaticalCase !== 'nominative') return feminine ? 'اثنتين' : 'اثنين';
    return ones[n];
  }
  if (n < 20) {
    if (n === 12 && grammaticalCase !== 'nominative') return feminine ? 'اثنتي عشرة' : 'اثني عشر';
    return (feminine ? TEENS_F : TEENS_M)[n - 10];
  }
  const unit = n % 10;
  const tens = TENS[Math.floor(n / 10)];
  const inflectedTens = grammaticalCase === 'nominative' ? tens : tens.replace(/ون$/, 'ين');
  return unit ? `${ones[unit]} و${inflectedTens}` : inflectedTens;
}

function under1000(n, feminine, grammaticalCase) {
  const h = Math.floor(n / 100);
  const rest = n % 100;
  const parts = [];
  if (h) {
    if (h === 2 && grammaticalCase !== 'nominative') parts.push('مئتين');
    else parts.push(HUNDREDS[h]);
  }
  if (rest) parts.push(under100(rest, feminine, grammaticalCase));
  return parts.join(' و');
}

function scaleGroup(n, scaleIndex, feminine, grammaticalCase) {
  if (!n) return '';
  if (scaleIndex === 0) return under1000(n, feminine, grammaticalCase);
  const [one, two, plural, singular] = SCALES[scaleIndex];
  if (n === 1) return one;
  if (n === 2) return grammaticalCase === 'nominative' ? two : two.replace(/ان$/, 'ين');
  if (n >= 3 && n <= 10) return `${under1000(n, false, grammaticalCase)} ${plural}`;
  return `${under1000(n, false, grammaticalCase)} ${singular}`;
}

export function numberToArabicWords(input, options = {}) {
  const { feminine = false, grammaticalCase = 'nominative' } = options;
  if (!['nominative', 'accusative', 'genitive'].includes(grammaticalCase)) throw new Error('اختر حالة إعرابية صحيحة.');
  const normalized = normalizeDigits(input).trim();
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) throw new Error('أدخل رقماً صحيحاً أو عشرياً.');
  const negative = normalized.startsWith('-');
  const unsigned = negative ? normalized.slice(1) : normalized;
  const [wholePart, fraction] = unsigned.split('.');
  const whole = Number(wholePart);
  if (!Number.isSafeInteger(whole) || whole > 999999999999) throw new Error('الحد الأقصى المدعوم 999,999,999,999.');
  if (fraction && fraction.length > 6) throw new Error('يسمح بست خانات عشرية كحد أقصى.');
  if (whole === 0 && !fraction) return 'صفر';

  const groups = [];
  let remaining = whole;
  let scale = 0;
  while (remaining > 0) {
    const group = remaining % 1000;
    if (group) groups.unshift({ value: group, scale });
    remaining = Math.floor(remaining / 1000);
    scale += 1;
  }
  let result = groups.map(({ value, scale: s }) => scaleGroup(value, s, s === 0 ? feminine : false, grammaticalCase)).join(' و');
  if (!result) result = 'صفر';
  if (negative) result = `سالب ${result}`;
  if (fraction && Number(fraction) !== 0) result += ` فاصلة ${fraction.split('').map((d) => Number(d) === 0 ? 'صفر' : under100(Number(d), false, grammaticalCase)).join(' و')}`;
  return result;
}
