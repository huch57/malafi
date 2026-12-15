const hits = new Map(); // تحديد بسيط للطلبات؛ في بيئة serverless يُفضّل خدمة خارجية (مثل Upstash).
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: 'invalid' }, { status: 400 }); }
  const name = String(body.name || '').trim(); const email = String(body.email || '').trim(); const message = String(body.message || '').trim();
  if (body.website) return Response.json({ ok: true }); // honeypot للبوتات
  if (!name || name.length > 100 || !EMAIL.test(email) || email.length > 200 || message.length < 10 || message.length > 3000) return Response.json({ error: 'invalid' }, { status: 400 });

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'; const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 3600e3);
  if (recent.length >= 5) return Response.json({ error: 'rate' }, { status: 429 });
  hits.set(ip, [...recent, now]);

  const { RESEND_API_KEY: key, CONTACT_TO_EMAIL: to, CONTACT_FROM_EMAIL: from = 'Malafi <onboarding@resend.dev>' } = process.env;
  if (!key || !to) return Response.json({ error: 'not_configured' }, { status: 503 });
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, reply_to: email, subject: `رسالة من موقع ملفّي: ${name.slice(0, 60)}`, html: `<p><b>${esc(name)}</b> (${esc(email)})</p><p>${esc(message).replace(/\n/g, '<br>')}</p>` }),
  }).catch(() => null);
  if (!res?.ok) return Response.json({ error: 'send_failed' }, { status: 502 });
  return Response.json({ ok: true });
}
