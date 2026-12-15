'use client';
import { useState } from 'react';
import { UploadCloud, Download } from 'lucide-react';
import { toast } from 'sonner';
import { useDropzone } from 'react-dropzone';
import { downloadBlob } from '@/lib/pdf-utils';
import { usePreferences } from './PreferencesProvider';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const field = 'w-full rounded-xl border border-line bg-panel px-4 py-3';
const fmt = (b) => (b > 1048576 ? (b / 1048576).toFixed(2) + ' MB' : Math.ceil(b / 1024) + ' KB');

export default function ImageTool({ mode }) {
  const { language } = usePreferences(); const en = language === 'en'; const t = (a, e) => (en ? e : a);
  const [file, setFile] = useState(null); const [dim, setDim] = useState({ w: 0, h: 0 }); const [busy, setBusy] = useState(false);
  const [quality, setQuality] = useState(70); const [width, setWidth] = useState(0); const [target, setTarget] = useState('image/jpeg'); const [info, setInfo] = useState('');

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ multiple: false, accept: { 'image/jpeg': [], 'image/png': [], 'image/webp': [] }, onDrop: (files, rej) => {
    if (rej.length || !files[0]) return toast.error(t('اختر صورة JPG أو PNG أو WebP.', 'Choose a JPG, PNG or WebP image.'));
    if (files[0].size > 40 * 1048576) return toast.error(t('حجم الصورة يتجاوز 40 MB.', 'Image exceeds 40 MB.'));
    const url = URL.createObjectURL(files[0]); const img = new Image();
    img.onload = () => { setDim({ w: img.naturalWidth, h: img.naturalHeight }); setWidth(img.naturalWidth); setFile(files[0]); setInfo(''); URL.revokeObjectURL(url); };
    img.onerror = () => { URL.revokeObjectURL(url); toast.error(t('تعذرت قراءة الصورة.', 'Could not read the image.')); };
    img.src = url;
  } });

  const run = async () => {
    if (!file) return toast.error(t('اختر صورة أولاً.', 'Choose an image first.'));
    setBusy(true);
    try {
      const bmp = await createImageBitmap(file);
      const w = mode === 'resize-image' ? Math.max(1, Math.min(8000, Math.round(width))) : bmp.width;
      const h = Math.round((bmp.height * w) / bmp.width);
      const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      const type = mode === 'convert-image' ? target : mode === 'compress-image' ? 'image/jpeg' : file.type;
      if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); }
      ctx.drawImage(bmp, 0, 0, w, h);
      const blob = await new Promise((r) => canvas.toBlob(r, type, mode === 'compress-image' ? quality / 100 : 0.92));
      if (!blob) throw new Error('encode');
      if (mode === 'compress-image' && blob.size >= file.size) { setInfo(t('الصورة مضغوطة أصلاً؛ جرّب جودة أقل.', 'Already well compressed; try a lower quality.')); return toast.info(t('الناتج ليس أصغر من الأصل.', 'The result is not smaller than the original.')); }
      setInfo(`${fmt(file.size)} → ${fmt(blob.size)}`);
      downloadBlob(blob, `malafi-${mode}.${EXT[type]}`);
      toast.success(t('تم تجهيز الصورة.', 'Your image is ready.'));
    } catch { toast.error(t('تعذرت معالجة الصورة.', 'Could not process the image.')); }
    finally { setBusy(false); }
  };

  return <div className="space-y-4">
    <div {...getRootProps()} className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center ${isDragActive ? 'border-cyan bg-cyan/10' : 'border-line bg-panel'}`}><input {...getInputProps()} /><UploadCloud className="mx-auto mb-2 text-cyan" size={34} /><p className="font-bold">{file ? file.name : t('اسحب صورة أو اضغط للاختيار', 'Drop an image or click to browse')}</p>{file && <p className="mt-1 text-sm text-muted">{dim.w}×{dim.h} · {fmt(file.size)}</p>}</div>
    {mode === 'compress-image' && <div><label htmlFor="q" className="mb-1 block text-sm font-medium">{t('الجودة', 'Quality')}: {quality}%</label><input id="q" type="range" min="10" max="95" value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full" /><p className="mt-1 text-xs text-muted">{t('يتم الحفظ بصيغة JPG.', 'Output is saved as JPG.')}</p></div>}
    {mode === 'resize-image' && <div><label htmlFor="w" className="mb-1 block text-sm font-medium">{t('العرض الجديد (بكسل) — الارتفاع يتناسب تلقائياً', 'New width (px) — height scales automatically')}</label><input id="w" type="number" min="1" max="8000" value={width} onChange={(e) => setWidth(e.target.value)} dir="ltr" className={field} /></div>}
    {mode === 'convert-image' && <div><label htmlFor="f" className="mb-1 block text-sm font-medium">{t('الصيغة المطلوبة', 'Target format')}</label><select id="f" value={target} onChange={(e) => setTarget(e.target.value)} className={field}><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></div>}
    <button onClick={run} disabled={!file || busy} className="flex items-center gap-2 rounded-xl bg-brand px-5 py-3 font-medium text-white disabled:opacity-50"><Download size={18} />{busy ? t('جارٍ المعالجة…', 'Processing…') : t('نفّذ وحمّل الصورة', 'Process and download')}</button>
    {info && <p className="text-sm text-mint">{info}</p>}
    <p className="text-xs text-muted">{t('المعالجة تتم داخل المتصفح. الحد الأقصى 40 MB.', 'Processing happens in your browser. Maximum size: 40 MB.')}</p>
  </div>;
}
