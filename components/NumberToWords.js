'use client';
import { useState } from 'react';
import { Copy } from 'lucide-react';
import { toast } from 'sonner';
import { numberToArabicWords } from '@/lib/number-to-words';
import { usePreferences } from './PreferencesProvider';

export default function NumberToWords() {
  const { language } = usePreferences(); const en = language === 'en';
  const [value, setValue] = useState(''); const [feminine, setFeminine] = useState(false); const [grammaticalCase, setGrammaticalCase] = useState('nominative');
  let result = ''; let error = '';
  if (value.trim()) { try { result = numberToArabicWords(value, { feminine, grammaticalCase }); } catch (e) { error = e.message; } }
  const copy = async () => { try { await navigator.clipboard.writeText(result); toast.success(en ? 'Result copied.' : 'تم نسخ النتيجة.'); } catch { toast.error(en ? 'Could not copy. Select and copy the text manually.' : 'تعذر النسخ؛ حدّد النص وانسخه يدوياً.'); } };
  return <div className="space-y-4"><label htmlFor="number-input" className="block font-medium">{en ? "Enter a number" : "اكتب الرقم"}</label><input id="number-input" inputMode="decimal" dir="ltr" value={value} onChange={(e) => setValue(e.target.value)} placeholder={en ? "Example: 1250.50" : "مثال: 1250.50"} className="w-full rounded-xl border border-line bg-panel px-4 py-3 text-lg"/><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={feminine} onChange={(e) => setFeminine(e.target.checked)} className="accent-cyan"/> {en ? "Feminine form when needed" : "صيغة المؤنث عند الحاجة"}</label><label className="block text-sm font-medium" htmlFor="number-case">{en ? "Grammatical case" : "الحالة الإعرابية"}</label><select id="number-case" value={grammaticalCase} onChange={(e) => setGrammaticalCase(e.target.value)} className="w-full rounded-xl border border-line bg-panel px-4 py-3"><option value="nominative">{en ? "Nominative" : "الرفع"}</option><option value="accusative">{en ? "Accusative" : "النصب"}</option><option value="genitive">{en ? "Genitive" : "الجر"}</option></select><div aria-live="polite" className="min-h-24 rounded-2xl border border-line bg-panel p-5"><p className="text-xs text-muted">{en ? "Result" : "النتيجة"}</p>{error ? <p className="mt-2 text-sm text-red-400">{error}</p> : <p className="mt-2 text-lg font-bold leading-8">{result || (en ? 'Your result will appear here' : 'ستظهر الكلمات هنا')}</p>}</div><button onClick={copy} disabled={!result || !!error} className="flex items-center gap-2 rounded-xl bg-brand px-5 py-3 font-medium disabled:opacity-50"><Copy size={18}/>{en ? "Copy result" : "نسخ النتيجة"}</button><p className="text-xs leading-6 text-muted">{en ? "The grammatical option affects selected dual and tens forms. Correct wording also depends on the counted noun and sentence context; verify formal documents." : "اخترنا حالة الإعراب لتصريف بعض صيغ المثنى والعشرات. تبقى الصياغة مرتبطة بالمعدود وموقع العدد في الجملة؛ راجع النص في السياقات الرسمية."}</p></div>;
}
