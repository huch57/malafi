'use client';
import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { UploadCloud, Download } from 'lucide-react';
import { toast } from 'sonner';
import { useDropzone } from 'react-dropzone';
import { downloadBlob, validatePdfFile } from '@/lib/pdf-utils';
import { usePreferences } from './PreferencesProvider';

export default function SplitPdf() {
  const { language } = usePreferences(); const en = language === 'en';
  const [file, setFile] = useState(null);
  const [range, setRange] = useState('1');
  const [busy, setBusy] = useState(false);
  const [pageCount, setPageCount] = useState(0);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ multiple: false, accept: { 'application/pdf': ['.pdf'] }, onDrop: async (files, rejected) => {
    if (rejected.length) return toast.error(en ? 'Choose a valid PDF file.' : 'اختر ملف PDF صالحاً.');
    try { validatePdfFile(files[0]); const doc = await PDFDocument.load(await files[0].arrayBuffer()); setFile(files[0]); setPageCount(doc.getPageCount()); setRange(`1-${doc.getPageCount()}`); }
    catch (e) { toast.error(e.message?.includes('40 MB') || e.message?.includes('فارغ') || e.message?.includes('ليس ملف') ? e.message : 'تعذرت قراءة ملف PDF؛ قد يكون تالفاً أو محمياً بكلمة مرور.'); }
  }});
  const split = async () => {
    if (!file) return toast.error(en ? 'Choose a PDF file first.' : 'اختر ملف PDF أولاً.');
    const indexes = [];
    try {
      for (const part of range.split(',')) {
        const [a, b = a] = part.trim().split('-').map(Number);
        if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || b < a || b > pageCount) throw new Error(en ? 'Enter a valid page range, e.g. 1-3,5.' : 'اكتب نطاق صفحات صحيحاً، مثل 1-3,5.');
        for (let p = a; p <= b; p++) indexes.push(p - 1);
      }
      if (!indexes.length || new Set(indexes).size !== indexes.length) throw new Error(en ? 'The range is empty or contains duplicate pages.' : 'النطاق فارغ أو يحتوي صفحات مكررة.');
      setBusy(true);
      const source = await PDFDocument.load(await file.arrayBuffer());
      const output = await PDFDocument.create();
      const pages = await output.copyPages(source, indexes);
      pages.forEach((page) => output.addPage(page));
      downloadBlob(new Blob([await output.save()], { type: 'application/pdf' }), 'malafi-split.pdf');
      toast.success(en ? 'Selected pages exported.' : 'تم إنشاء ملف الصفحات المحددة.');
    } catch (e) { toast.error(e.message || (en ? 'Could not split the PDF.' : 'تعذر تقسيم الملف.')); }
    finally { setBusy(false); }
  };
  return <div className="space-y-4"><div {...getRootProps()} className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center ${isDragActive ? 'border-cyan bg-cyan/10' : 'border-line bg-panel'}`}><input {...getInputProps()} /><UploadCloud className="mx-auto mb-2 text-cyan" size={34}/><p className="font-bold">{file ? file.name : en ? 'Drop a PDF or click to browse' : 'اسحب ملف PDF أو اضغط للاختيار'}</p>{file && <p className="mt-1 text-sm text-muted">{en ? 'Pages:' : 'عدد الصفحات:'} {pageCount}</p>}</div><label className="block text-sm font-medium" htmlFor="page-range">{en ? 'Page numbers (example: 1-3,5)' : 'أرقام الصفحات (مثال: 1-3,5)'}</label><input id="page-range" value={range} onChange={(e) => setRange(e.target.value)} className="w-full rounded-xl border border-line bg-panel px-4 py-3" dir="ltr"/><button onClick={split} disabled={!file || busy} className="flex items-center gap-2 rounded-xl bg-brand px-5 py-3 font-medium disabled:opacity-50"><Download size={18}/>{busy ? en ? 'Splitting…' : 'جارٍ التقسيم…' : en ? 'Extract pages and download' : 'استخراج الصفحات وتحميلها'}</button><p className="text-xs text-muted">{en ? "Processing happens in your browser. Maximum file size: 40 MB." : "المعالجة تتم داخل المتصفح. الحد الأقصى لحجم الملف 40 MB."}</p></div>;
}
