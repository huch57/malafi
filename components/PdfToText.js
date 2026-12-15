'use client';
import { useState } from 'react';
import { UploadCloud, Download } from 'lucide-react';
import { toast } from 'sonner';
import { useDropzone } from 'react-dropzone';
import { downloadBlob, validatePdfFile } from '@/lib/pdf-utils';
import { usePreferences } from './PreferencesProvider';

export default function PdfToText() {
  const { language } = usePreferences(); const en = language === 'en'; const t = (a, e) => (en ? e : a);
  const [busy, setBusy] = useState(false); const [name, setName] = useState('');
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ multiple: false, accept: { 'application/pdf': ['.pdf'] }, onDrop: async (files, rej) => {
    if (rej.length || !files[0]) return toast.error(t('اختر ملف PDF صالحاً.', 'Choose a valid PDF file.'));
    setBusy(true);
    try {
      validatePdfFile(files[0]); setName(files[0].name);
      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs'); pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      const doc = await pdfjs.getDocument({ data: await files[0].arrayBuffer() }).promise;
      if (doc.numPages > 300) throw new Error('PAGES');
      let out = '';
      for (let n = 1; n <= doc.numPages; n++) { const c = await (await doc.getPage(n)).getTextContent(); out += c.items.map((i) => i.str + (i.hasEOL ? '\n' : '')).join('') + '\n\n'; }
      if (!out.trim()) return toast.error(t('ما وُجد نص في الملف؛ غالباً هو صور ممسوحة وتحتاج OCR (غير متوفر بعد).', 'No text found; it is probably a scanned PDF that needs OCR (not available yet).'));
      downloadBlob(new Blob(['\ufeff' + out], { type: 'text/plain;charset=utf-8' }), 'malafi-text.txt');
      toast.success(t('تم استخراج النص.', 'Text extracted.'));
    } catch (e) { toast.error(e.message === 'PAGES' ? t('الحد الأقصى 300 صفحة.', 'Maximum 300 pages.') : /40 MB|فارغ|ليس ملف/.test(e.message) ? e.message : t('تعذرت قراءة الملف؛ قد يكون تالفاً أو محمياً بكلمة مرور.', 'Could not read the file; it may be damaged or password-protected.')); }
    finally { setBusy(false); }
  } });
  return <div className="space-y-3"><div {...getRootProps()} className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center ${isDragActive ? 'border-cyan bg-cyan/10' : 'border-line bg-panel'}`}><input {...getInputProps()} /><UploadCloud className="mx-auto mb-2 text-cyan" size={34} /><p className="font-bold">{busy ? t('جارٍ الاستخراج…', 'Extracting…') : name || t('اسحب ملف PDF أو اضغط للاختيار', 'Drop a PDF or click to browse')}</p></div><p className="flex items-center gap-2 text-xs text-muted"><Download size={14} />{t('يُحمّل ملف TXT تلقائياً. المعالجة داخل المتصفح.', 'A TXT file downloads automatically. Processing happens in your browser.')}</p></div>;
}
