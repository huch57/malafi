'use client';
import { useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { toast } from 'sonner';
import { usePreferences } from './PreferencesProvider';
import { downloadBlob, validatePdfFile } from '@/lib/pdf-utils';
import { extractPages, groupLines, toParagraphs, toRows, buildDocx, buildXlsx, buildPptx } from '@/lib/pdf-convert';

const MIME = { docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' };
const NOTE = {
  docx: ['يستخرج النص ويبنيه كمستند Word قابل للتعديل. الصور والجداول والتنسيق الأصلي لا تُنقل.', 'Extracts the text into an editable Word document. Images, tables and original layout are not carried over.'],
  xlsx: ['يقرأ النص ويرتّبه في خلايا حسب مكانه في الصفحة. يناسب الجداول المنظمة، والصور لا تُنقل.', 'Reads the text and places it in cells based on its position. Best for well-structured tables; images are not carried over.'],
  pptx: ['تتحول كل صفحة إلى شريحة بصورة عالية الجودة، فتبقى مطابقة للأصل لكن نصها لا يُعدَّل.', 'Each page becomes a high-quality image slide, so it matches the original but the text is not editable.'],
};

export default function PdfToOffice({ format }) {
  const { language } = usePreferences(); const en = language === 'en'; const t = (a, e) => (en ? e : a);
  const [file, setFile] = useState(null); const [busy, setBusy] = useState(false); const [progress, setProgress] = useState('');

  const errorText = (e) => e?.name === 'PasswordException' ? t('الملف محمي بكلمة مرور. افتحي حمايته أولاً بأداة «فتح PDF المحمي».', 'This PDF is password-protected. Unlock it first with the Unlock PDF tool.')
    : e?.message === 'TOO_MANY_PAGES' ? t('عدد الصفحات يتجاوز الحد المسموح لهذه الأداة.', 'The page count exceeds this tool’s limit.')
    : e?.message === 'NO_TEXT' ? t('لا يحتوي الملف على نص قابل للتحديد (غالباً ممسوح ضوئياً). استخدمي أداة OCR أولاً.', 'No selectable text found (probably a scanned PDF). Use the OCR tool first.')
    : /40 MB|فارغ|ليس ملف/.test(e?.message || '') ? e.message : t('تعذرت قراءة الملف؛ قد يكون تالفاً.', 'Could not read the file; it may be damaged.');

  async function run() {
    if (!file) return toast.error(t('اختاري ملف PDF أولاً.', 'Choose a PDF first.'));
    try { validatePdfFile(file); } catch (e) { return toast.error(e.message); }
    setBusy(true);
    try {
      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs'); pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      const data = await file.arrayBuffer(); const name = (file.name.replace(/\.pdf$/i, '') || 'malafi') + '.' + format;
      let out;
      if (format === 'pptx') {
        const doc = await pdfjs.getDocument({ data: new Uint8Array(data) }).promise;
        if (doc.numPages > 100) throw new Error('TOO_MANY_PAGES');
        const pages = [];
        for (let n = 1; n <= doc.numPages; n++) {
          setProgress(`${n}/${doc.numPages}`);
          const page = await doc.getPage(n); const base = page.getViewport({ scale: 1 }); const vp = page.getViewport({ scale: Math.min(2, 1800 / base.width) });
          const c = document.createElement('canvas'); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
          await page.render({ canvasContext: c.getContext('2d'), viewport: vp, background: 'rgb(255,255,255)' }).promise;
          pages.push({ data: c.toDataURL('image/jpeg', 0.85), w: base.width, h: base.height }); c.width = c.height = 0;
        }
        setProgress(t('جارٍ بناء الملف…', 'Building file…'));
        const mod = await import('pptxgenjs'); out = await buildPptx(mod.default || mod, pages, 'blob');
      } else {
        const lines = (await extractPages(pdfjs, data, 300)).map(groupLines);
        if (!lines.some((l) => l.length)) throw new Error('NO_TEXT');
        if (format === 'docx') out = await buildDocx(lines.map(toParagraphs));
        else {
          const rows = []; let rtl = 0;
          lines.forEach((l, i) => { if (i && rows.length) rows.push([]); toRows(l).forEach((r) => { rows.push(r.cells); if (r.rtl) rtl++; }); });
          out = await buildXlsx(rows, rtl > rows.length / 2);
        }
      }
      downloadBlob(out instanceof Blob ? out : new Blob([out], { type: MIME[format] }), name);
      toast.success(t('اكتمل التحويل.', 'Conversion complete.'));
    } catch (e) { console.error(e); toast.error(errorText(e)); } finally { setBusy(false); setProgress(''); }
  }

  const label = { docx: 'Word', xlsx: 'Excel', pptx: 'PowerPoint' }[format];
  return <div className="space-y-4">
    <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-line bg-panel p-8 text-center"><UploadCloud className="mx-auto mb-2 text-cyan" size={32} /><span className="font-semibold">{file?.name || t('اختاري ملف PDF', 'Choose a PDF')}</span><input className="sr-only" type="file" accept="application/pdf,.pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} /></label>
    <div className="rounded-xl border border-line bg-panel p-3 text-sm leading-6 text-muted">{NOTE[format][en ? 1 : 0]} {t('المعالجة تتم داخل متصفحك.', 'Processing happens in your browser.')}</div>
    <button disabled={!file || busy} onClick={run} className="rounded-xl bg-brand px-5 py-3 font-semibold text-white disabled:opacity-50">{busy ? (progress || t('جارٍ التحويل…', 'Converting…')) : t(`تحويل إلى ${label}`, `Convert to ${label}`)}</button>
  </div>;
}
