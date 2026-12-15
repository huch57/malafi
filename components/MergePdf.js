"use client";
import { useEffect, useState } from "react";
import { validatePdfFile, MAX_TOTAL_SIZE } from "@/lib/pdf-utils";
import { useDropzone } from "react-dropzone";
import { PDFDocument } from "pdf-lib";
import { toast } from "sonner";
import { usePreferences } from "./PreferencesProvider";
import { UploadCloud, X, ArrowUp, ArrowDown, FileText, Download, Loader2 } from "lucide-react";

const MAX_TOTAL_MB = 100;
const fmt = (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.ceil(b / 1024) + " KB");

export default function MergePdf() {
  const { language } = usePreferences(); const en = language === "en";
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // { url, size }

  useEffect(() => () => result && URL.revokeObjectURL(result.url), [result]);

  const onDrop = (accepted, rejected) => {
    if (rejected.length) toast.error(en ? "Select PDF files only." : "ارفع ملفات PDF فقط.");
    if (!accepted.length) return;
    try { accepted.forEach(validatePdfFile); } catch (e) { toast.error(e.message); return; }
    setItems((cur) => [...cur, ...accepted.map((file) => ({ id: crypto.randomUUID(), file }))]);
    setResult(null);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
  });

  const move = (i, d) => {
    setItems((cur) => {
      const next = [...cur];
      [next[i], next[i + d]] = [next[i + d], next[i]];
      return next;
    });
    setResult(null);
  };
  const remove = (id) => { setItems((c) => c.filter((x) => x.id !== id)); setResult(null); };

  const merge = async () => {
    const total = items.reduce((s, x) => s + x.file.size, 0);
    if (items.length < 2) return toast.error(en ? "Add at least two PDF files." : "أضف ملفين PDF على الأقل.");
    if (total > MAX_TOTAL_SIZE) return toast.error(en ? `Total size exceeds ${MAX_TOTAL_MB} MB.` : `الحجم الكلي أكبر من ${MAX_TOTAL_MB} MB.`);
    setBusy(true);
    try {
      const out = await PDFDocument.create();
      for (const { file } of items) {
        let pdf;
        try {
          pdf = await PDFDocument.load(await file.arrayBuffer());
        } catch {
          throw new Error(en ? `Could not read “${file.name}”. It may be password-protected or damaged.` : `تعذّر قراءة «${file.name}». قد يكون محمياً بكلمة مرور أو تالفاً.`);
        }
        if (pdf.getPageCount() === 0) throw new Error(`الملف «${file.name}» لا يحتوي صفحات.`);
        const pages = await out.copyPages(pdf, pdf.getPageIndices());
        pages.forEach((p) => out.addPage(p));
      }
      const bytes = await out.save();
      const blob = new Blob([bytes], { type: "application/pdf" });
      setResult({ url: URL.createObjectURL(blob), size: blob.size });
      toast.success(en ? "PDF files merged successfully." : "تم دمج الملفات.");
    } catch (e) {
      toast.error(e.message || "صار خطأ أثناء الدمج.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div
        {...getRootProps({ role: "button", "aria-label": en ? "Choose PDF files or drop them here" : "اختر ملفات PDF أو اسحبها هنا" })}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${
          isDragActive ? "border-cyan bg-cyan/10" : "border-line bg-panel hover:border-brand"
        }`}
      >
        <input {...getInputProps()} />
        <UploadCloud className="mx-auto mb-3 text-cyan" size={40} />
        <p className="font-bold">{en ? "Drop PDF files here" : "اسحب ملفات PDF هنا"}</p>
        <p className="mt-1 text-sm text-muted">{en ? "or click to browse your device" : "أو اضغط لاختيارها من جهازك"}</p>
      </div>

      {items.length > 0 && (
        <ul className="space-y-2">
          {items.map(({ id, file }, i) => (
            <li key={id} className="flex items-center gap-3 rounded-xl border border-line bg-panel p-3">
              <FileText className="shrink-0 text-cyan" size={20} />
              <span className="min-w-0 flex-1 truncate text-sm" dir="ltr">{file.name}</span>
              <span className="text-xs text-muted">{fmt(file.size)}</span>
              <button onClick={() => move(i, -1)} disabled={i === 0} aria-label={en ? "Move up" : "تحريك للأعلى"} className="p-1 text-muted hover:text-white disabled:opacity-30"><ArrowUp size={18} /></button>
              <button onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={en ? "Move down" : "تحريك للأسفل"} className="p-1 text-muted hover:text-white disabled:opacity-30"><ArrowDown size={18} /></button>
              <button onClick={() => remove(id)} aria-label={en ? "Remove file" : "حذف الملف"} className="p-1 text-muted hover:text-red-400"><X size={18} /></button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={merge}
          disabled={items.length < 2 || busy}
          className="flex items-center gap-2 rounded-xl bg-brand px-6 py-3 font-medium hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy && <Loader2 className="animate-spin" size={18} />}
          {busy ? en ? "Merging…" : "جارٍ الدمج…" : en ? "Merge files" : "ادمج الملفات"}
        </button>
        {items.length === 1 && <span className="text-sm text-muted">{en ? "Add at least one more file." : "أضف ملفاً ثانياً على الأقل."}</span>}
        {result && (
          <a href={result.url} download="merged.pdf" className="flex items-center gap-2 rounded-xl bg-mint px-6 py-3 font-medium text-ink hover:brightness-110">
            <Download size={18} /> تحميل الملف ({fmt(result.size)})
          </a>
        )}
      </div>
    </div>
  );
}
