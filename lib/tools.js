import { Merge, Scissors, Shrink, ImagePlus, Images, Hash } from 'lucide-react';

// لا تغيّر ready إلى true إلا بعد اختبار الأداة فعلياً.
export const tools = [
  { slug: 'merge-pdf', title: 'دمج ملفات PDF', desc: 'ادمج عدة ملفات في ملف واحد بالترتيب اللي تبيه.', icon: Merge, ready: false },
  { slug: 'split-pdf', title: 'تقسيم PDF', desc: 'استخرج صفحات محددة في ملف PDF جديد.', icon: Scissors, ready: false },
  { slug: 'compress-pdf', title: 'ضغط PDF', desc: 'تقليل حجم ملفات PDF.', icon: Shrink, ready: false },
  { slug: 'images-to-pdf', title: 'صور إلى PDF', desc: 'حوّل صور PNG وJPG إلى ملف PDF.', icon: ImagePlus, ready: false },
  { slug: 'pdf-to-images', title: 'PDF إلى صور', desc: 'حوّل صفحات PDF إلى صور PNG.', icon: Images, ready: false },
  { slug: 'number-to-words', title: 'أرقام إلى كلمات', desc: 'حوّل الأرقام إلى كلمات عربية.', icon: Hash, ready: false },
];
