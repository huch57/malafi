'use client';
import { useState } from 'react';
import { usePreferences } from './PreferencesProvider';

const CAL = 'islamic-umalqura';
const parts = (d, loc) => Object.fromEntries(new Intl.DateTimeFormat(loc, { calendar: CAL, numberingSystem: 'latn', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(d).filter((p) => p.type !== 'literal').map((p) => [p.type, Number(p.value)]));
const longH = (d, loc) => new Intl.DateTimeFormat(loc, { calendar: CAL, dateStyle: 'full' }).format(d);
const field = 'w-full rounded-xl border border-line bg-panel px-4 py-3';

export function hijriToGregorian(y, m, d) {
  const guess = new Date(Date.UTC(Math.round(622 + (y - 1) * 0.97023 + (m - 1) * 0.0809), 0, 1));
  for (let off = -400; off <= 400; off++) { const c = new Date(guess.getTime() + off * 864e5); const p = parts(c, 'en'); if (p.year === y && p.month === m && p.day === d) return c; }
  return null;
}

export default function HijriDate() {
  const { language } = usePreferences(); const en = language === 'en'; const loc = en ? 'en' : 'ar';
  const today = new Date().toISOString().slice(0, 10); const h = parts(new Date(), 'en');
  const [g, setG] = useState(today); const [hy, setHy] = useState(h.year); const [hm, setHm] = useState(h.month); const [hd, setHd] = useState(h.day);
  const gd = g ? new Date(g + 'T12:00:00Z') : null; const rev = hijriToGregorian(Number(hy), Number(hm), Number(hd));
  const out = 'rounded-xl border border-line bg-ink p-4 text-lg font-bold text-cyan';
  return <div className="space-y-8">
    <section className="space-y-3"><h2 className="text-lg font-bold">{en ? 'Gregorian → Hijri' : 'من الميلادي إلى الهجري'}</h2><input type="date" aria-label={en ? 'Gregorian date' : 'التاريخ الميلادي'} value={g} onChange={(e) => setG(e.target.value)} className={field} dir="ltr" />{gd && !isNaN(gd) && <p className={out}>{longH(gd, loc)}</p>}</section>
    <section className="space-y-3"><h2 className="text-lg font-bold">{en ? 'Hijri → Gregorian' : 'من الهجري إلى الميلادي'}</h2><div className="grid grid-cols-3 gap-3" dir="ltr"><input type="number" aria-label={en ? 'Hijri year' : 'السنة الهجرية'} value={hy} onChange={(e) => setHy(e.target.value)} className={field} /><input type="number" min="1" max="12" aria-label={en ? 'Month' : 'الشهر'} value={hm} onChange={(e) => setHm(e.target.value)} className={field} /><input type="number" min="1" max="30" aria-label={en ? 'Day' : 'اليوم'} value={hd} onChange={(e) => setHd(e.target.value)} className={field} /></div>{rev ? <p className={out}>{new Intl.DateTimeFormat(loc, { dateStyle: 'full', timeZone: 'UTC' }).format(rev)}</p> : <p className="text-sm text-muted">{en ? 'Enter a valid Hijri date (supported range ≈ 1300–1600 AH).' : 'أدخل تاريخاً هجرياً صحيحاً (النطاق المدعوم تقريباً 1300–1600 هـ).'}</p>}</section>
    <p className="text-xs leading-6 text-muted">{en ? 'Uses the Umm al-Qura calendar from your browser. Actual month starts may differ by a day based on moon sighting.' : 'يعتمد تقويم أم القرى من متصفحك. قد يختلف بداية الشهر الفعلي بيوم حسب رؤية الهلال.'}</p>
  </div>;
}
