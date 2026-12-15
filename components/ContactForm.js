'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { usePreferences } from './PreferencesProvider';

const field = 'w-full rounded-xl border border-line bg-panel px-4 py-3';
export default function ContactForm() {
  const { language } = usePreferences(); const en = language === 'en'; const t = (a, e) => (en ? e : a);
  const [busy, setBusy] = useState(false); const [done, setDone] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (res.ok) { setDone(true); return; }
      const { error } = await res.json().catch(() => ({}));
      toast.error(error === 'not_configured' ? t('خدمة الإرسال غير مفعّلة بعد.', 'The mail service is not configured yet.') : error === 'rate' ? t('محاولات كثيرة، جرّب بعد ساعة.', 'Too many attempts, try again in an hour.') : error === 'invalid' ? t('تأكد من الاسم والبريد ورسالة لا تقل عن 10 أحرف.', 'Check your name, email, and a message of at least 10 characters.') : t('تعذر إرسال الرسالة.', 'Could not send your message.'));
    } catch { toast.error(t('تعذر الاتصال بالخادم.', 'Could not reach the server.')); }
    finally { setBusy(false); }
  };
  return <article className="mx-auto max-w-xl px-4 py-14"><h1 className="text-3xl font-bold">{t('تواصل معنا', 'Contact us')}</h1><p className="mt-3 leading-7 text-muted">{t('أرسل ملاحظاتك أو اقتراحات الأدوات أو بلاغات المشكلات.', 'Send feedback, tool suggestions, or problem reports.')}</p><p className="mt-4 text-sm text-muted">{t('أو راسلنا مباشرة:', 'Or reach us directly:')} <a href="mailto:webmalafi@gmail.com" dir="ltr" className="text-cyan hover:underline">webmalafi@gmail.com</a> · <a href="https://x.com/webmalafi" target="_blank" rel="noopener noreferrer" className="text-cyan hover:underline">X @webmalafi</a></p>
    {done ? <p className="mt-8 rounded-xl border border-mint p-5 text-mint">{t('وصلتنا رسالتك. شكراً لك.', 'Your message was sent. Thank you.')}</p> :
    <form onSubmit={submit} className="mt-8 space-y-4"><input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div><label htmlFor="n" className="mb-1 block text-sm font-medium">{t('الاسم', 'Name')}</label><input id="n" name="name" required maxLength={100} className={field} /></div>
      <div><label htmlFor="e" className="mb-1 block text-sm font-medium">{t('البريد الإلكتروني', 'Email')}</label><input id="e" name="email" type="email" required dir="ltr" className={field} /></div>
      <div><label htmlFor="m" className="mb-1 block text-sm font-medium">{t('الرسالة', 'Message')}</label><textarea id="m" name="message" required minLength={10} maxLength={3000} rows={6} className={field} /></div>
      <button disabled={busy} className="rounded-xl bg-brand px-6 py-3 font-medium text-white disabled:opacity-50">{busy ? t('جارٍ الإرسال…', 'Sending…') : t('إرسال', 'Send')}</button></form>}</article>;
}
