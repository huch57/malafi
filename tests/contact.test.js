import test from 'node:test';
import assert from 'node:assert/strict';
import { POST } from '../app/api/contact/route.js';

const req = (b, ip = '1.1.1.1') => new Request('http://x/api/contact', { method: 'POST', headers: { 'x-forwarded-for': ip }, body: JSON.stringify(b) });
const ok = { name: 'سارة', email: 'a@b.co', message: 'رسالة تجريبية طويلة كفاية' };
test('contact validation and config', async () => {
  delete process.env.RESEND_API_KEY;
  assert.equal((await POST(req({ ...ok, email: 'bad' }))).status, 400);
  assert.equal((await POST(req({ ...ok, message: 'قصيرة' }))).status, 400);
  assert.equal((await POST(req({ ...ok, website: 'spam' }))).status, 200);
  assert.equal((await POST(req(ok))).status, 503);
});
test('contact rate limit', async () => {
  let last; for (let i = 0; i < 6; i++) last = await POST(req(ok, '9.9.9.9'));
  assert.equal(last.status, 429);
});
