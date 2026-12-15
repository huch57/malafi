'use client';
import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { UploadCloud, Download } from 'lucide-react';
import { toast } from 'sonner';
import { useDropzone } from 'react-dropzone';
import { downloadBlob, validatePdfFile } from '@/lib/pdf-utils';
import { parseRange, rotatePdf, deletePages, numberPages, watermarkPdf, watermarkPdfImage } from '@/lib/pdf-edit';
import { usePreferences } from './PreferencesProvider';

const ERR = {
  RANGE_EMPTY: ['اكتب أرقام الصفحات.', 'Enter page numbers.'],
  RANGE_INVALID: ['نطاق الصفحات غير صحيح، مثال: 1-3,5.', 'Invalid page range, e.g. 1-3,5.'],
  DELETE_ALL: ['لا يمكن حذف كل صفحات الملف.', 'You cannot delete every page.'],
  WATERMARK_CHARSET: ['العلامة المائية تدعم الأحرف اللاتينية والأرقام فقط حالياً.', 'Watermarks currently support Latin letters and digits only.'],
};
const MODES = {
  'rotate-pdf': { out: 'malafi-rotated.pdf', range: true, optional: true, angle: true, run: (b, o) => rotatePdf(b, o.angle, o.idx) },
  'delete-pdf-pages': { out: 'malafi-pages-removed.pdf', range: true, run: (b, o) => deletePages(b, o.idx) },
  'pdf-page-numbers': { out: 'malafi-numbered.pdf', pos: true, run: (b, o) => numberPages(b, o.pos) },
  'pdf-watermark': { out: 'malafi-watermarked.pdf', text: true, run: async (b, o) => (/^[\x20-\x7E\u00A0-\u00FF]+$/.test(o.text) ? watermarkPdf(b, o.text) : watermarkPdfImage(b, await textToPng(o.text))) },
};
async function textToPng(text) {
  await document.fonts.ready;
  const size = 160; const font = `bold ${size}px "IBM Plex Sans Arabic", Tahoma, Arial, sans-serif`;
  const rtl = /[\u0590-\u08FF]/.test(text);
  const c = document.createElement('canvas'); const ctx = c.getContext('2d');
  if (!ctx) throw new Error('CANVAS_UNAVAILABLE');
  ctx.font = font; ctx.direction = rtl ? 'rtl' : 'ltr';
  const measuredWidth = Math.ceil(ctx.measureText(text).width);
  c.width = measuredWidth + 40; c.height = Math.ceil(size * 1.5);
  ctx.font = font; ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.textAlign = rtl ? 'right' : 'left'; ctx.fillStyle = '#808080'; ctx.textBaseline = 'middle';
  ctx.fillText(text, rtl ? c.width - 20 : 20, c.height / 2);
  const blob = await new Promise((resolve) => c.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('WATERMARK_RENDER_FAILED');
  return new Uint8Array(await blob.arrayBuffer());
}
const field = 'w-full rounded-xl border border-line bg-panel px-4 py-3';

export default function PdfEdit({ mode }) {
  const { language } = usePreferences(); const en = language === 'en'; const t = (a, e) => (en ? e : a);
  const cfg = MODES[mode];
  const [file, setFile] = useState(null); const [count, setCount] = useState(0); const [busy, setBusy] = useState(false);
  const [range, setRange] = useState(''); const [angle, setAngle] = useState(90); const [pos, setPos] = useState('bottom-center'); const [text, setText] = useState('');

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ multiple: false, accept: { 'application/pdf': ['.pdf'] }, onDrop: async (files, rejected) => {
    if (rejected.length) return toast.error(t('اختر ملف PDF صالحاً.', 'Choose a valid PDF file.'));
    try { validatePdfFile(files[0]); const d = await PDFDocument.load(await files[0].arrayBuffer()); setFile(files[0]); setCount(d.getPageCount()); }
    catch (e) { toast.error(/40 MB|فارغ|ليس ملف/.test(e.message) ? e.message : t('تعذرت قراءة الملف؛ قد يكون تالفاً أو محمياً بكلمة مرور.', 'Could not read the file; it may be damaged or password-protected.')); }
  } });

  const run = async () => {
    if (!file) return toast.error(t('اختر ملف PDF أولاً.', 'Choose a PDF file first.'));
    try {
      setBusy(true);
      const idx = cfg.range ? parseRange(range, count, cfg.optional) : null;
      if (cfg.text && !text.trim()) throw new Error('RANGE_EMPTY');
      const bytes = await cfg.run(await file.arrayBuffer(), { idx, angle, pos, text: text.trim() });
      downloadBlob(new Blob([bytes], { type: 'application/pdf' }), cfg.out);
      toast.success(t('تم تجهيز الملف.', 'Your file is ready.'));
    } catch (e) { const m = ERR[e.message]; toast.error(m ? m[en ? 1 : 0] : t('تعذرت معالجة الملف.', 'Could not process the file.')); }
    finally { setBusy(false); }
  };

  return <div className="space-y-4">
    <div {...getRootProps()} className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center ${isDragActive ? 'border-cyan bg-cyan/10' : 'border-line bg-panel'}`}><input {...getInputProps()} /><UploadCloud className="mx-auto mb-2 text-cyan" size={34} /><p className="font-bold">{file ? file.name : t('اسحب ملف PDF أو اضغط للاختيار', 'Drop a PDF or click to browse')}</p>{file && <p className="mt-1 text-sm text-muted">{t('عدد الصفحات:', 'Pages:')} {count}</p>}</div>
    {cfg.range && <div><label htmlFor="rng" className="mb-1 block text-sm font-medium">{cfg.optional ? t('الصفحات (اتركه فارغاً لكل الصفحات)', 'Pages (leave empty for all)') : t('الصفحات (مثال: 1-3,5)', 'Pages (e.g. 1-3,5)')}</label><input id="rng" dir="ltr" value={range} onChange={(e) => setRange(e.target.value)} className={field} /></div>}
    {cfg.angle && <div><label htmlFor="ang" className="mb-1 block text-sm font-medium">{t('زاوية التدوير', 'Rotation')}</label><select id="ang" value={angle} onChange={(e) => setAngle(Number(e.target.value))} className={field}><option value={90}>{t('90° مع عقارب الساعة', '90° clockwise')}</option><option value={180}>180°</option><option value={270}>{t('90° عكس عقارب الساعة', '90° counter-clockwise')}</option></select></div>}
    {cfg.pos && <div><label htmlFor="pos" className="mb-1 block text-sm font-medium">{t('مكان الرقم', 'Position')}</label><select id="pos" value={pos} onChange={(e) => setPos(e.target.value)} className={field}>{['bottom-center', 'bottom-left', 'bottom-right', 'top-center', 'top-left', 'top-right'].map((p) => <option key={p} value={p}>{p}</option>)}</select></div>}
    {cfg.text && <div><label htmlFor="wm" className="mb-1 block text-sm font-medium">{t('نص العلامة المائية (عربي أو لاتيني)', 'Watermark text (Arabic or Latin)')}</label><input id="wm" dir="auto" maxLength={40} value={text} onChange={(e) => setText(e.target.value)} className={field} /></div>}
    <button onClick={run} disabled={!file || busy} className="flex items-center gap-2 rounded-xl bg-brand px-5 py-3 font-medium text-white disabled:opacity-50"><Download size={18} />{busy ? t('جارٍ المعالجة…', 'Processing…') : t('نفّذ وحمّل الملف', 'Process and download')}</button>
    <p className="text-xs text-muted">{t('المعالجة تتم داخل المتصفح. الحد الأقصى 40 MB.', 'Processing happens in your browser. Maximum size: 40 MB.')}</p>
  </div>;
}
