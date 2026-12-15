'use client';
import { useState } from 'react';
import { usePreferences } from './PreferencesProvider';

export default function WordCounter() {
  const { language } = usePreferences(); const en = language === 'en';
  const [text, setText] = useState('');
  const words = (text.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) || []).length;
  const stats = [[en ? 'Words' : 'الكلمات', words], [en ? 'Characters' : 'الأحرف', [...text].length], [en ? 'Without spaces' : 'بدون مسافات', [...text.replace(/\s/g, '')].length], [en ? 'Lines' : 'الأسطر', text ? text.split(/\r?\n/).length : 0], [en ? 'Reading time (min)' : 'وقت القراءة (دقيقة)', words ? Math.max(1, Math.ceil(words / 200)) : 0]];
  return <div className="space-y-4"><label htmlFor="txt" className="sr-only">{en ? 'Text' : 'النص'}</label><textarea id="txt" value={text} onChange={(e) => setText(e.target.value)} rows={9} placeholder={en ? 'Type or paste your text here…' : 'اكتب أو الصق نصك هنا…'} className="w-full rounded-xl border border-line bg-panel p-4 leading-7" /><dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">{stats.map(([k, v]) => <div key={k} className="rounded-xl border border-line bg-panel p-3 text-center"><dd className="text-xl font-bold text-cyan">{v}</dd><dt className="mt-1 text-xs text-muted">{k}</dt></div>)}</dl></div>;
}
