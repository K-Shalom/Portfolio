import test from 'node:test';
import assert from 'node:assert/strict';
import { signInEmail, contactEmail } from '../security/emailTemplates.js';
import { authentication } from '../security/controls.js';

test('sign-in email has a matching copyable code, accurate expiry, plaintext and no external resources', () => {
  const email = signInEmail('174826');
  assert.match(email.text, /174826/); assert.match(email.html, />174826<\/p>/);
  assert.match(email.text, /10 minutes/); assert.match(email.html, /10 minutes/);
  assert.match(signInEmail('174826', 60000).text, /1 minute\./);
  assert.match(signInEmail('174826', 1500).text, /2 seconds/);
  assert.match(email.html, /<html lang="en">/);
  assert.match(email.html, /max-width:560px/);
  assert.doesNotMatch(email.html, /<img|<script|<form|<link|https?:\/\/|javascript:/i);
  for (const code of ['12345', '1234567', '123456\n', '<b>123', 123456]) assert.throws(() => signInEmail(code));
});

test('contact notification escapes all visitor fields and preserves plaintext sender/context/newlines', () => {
  const fields = { name: '<img src=x onerror=alert(1)>', email: 'visitor@example.test', subject: '<script>hello</script>', message: 'One & two\r\n<iframe>bad</iframe>\n"quoted"' };
  const email = contactEmail(fields);
  assert.doesNotMatch(email.html, /<script|<iframe|<img|<form|<link/i);
  for (const text of ['&lt;img', '&lt;script&gt;', '&lt;iframe&gt;', 'One &amp; two<br>']) assert.ok(email.html.includes(text), text);
  for (const value of Object.values(fields)) assert.ok(email.text.includes(value));
  assert.equal(email.subject, '[Portfolio Contact] ' + fields.subject);
});

test('styled authentication email retains private recipient, code consumption, expiry and failed-send invalidation', async () => {
  let now = 0, mail;
  const auth = authentication({ now: () => now, adminEmail: 'private-admin@example.test', from: 'sender@example.test', otpMs: 120000, sendMail: async value => { mail = value; } });
  const response = await auth.request();
  assert.equal(mail.to, 'private-admin@example.test');
  const code = mail.text.match(/\b\d{6}\b/)[0];
  assert.ok(!JSON.stringify(response).includes(code));
  assert.match(mail.html, /2 minutes/);
  assert.ok(auth.verify(code).token); assert.throws(() => auth.verify(code));
  now = 60001; await auth.request();
  now += 120001; assert.throws(() => auth.verify(mail.text.match(/\b\d{6}\b/)[0]));
  let rejectedCode;
  const failed = authentication({ now: () => 0, adminEmail: 'private-admin@example.test', from: 'sender@example.test', sendMail: async value => { rejectedCode = value.text.match(/\b\d{6}\b/)[0]; throw new Error('PRIVATE_PROVIDER_SENTINEL'); } });
  await assert.rejects(failed.request(), error => error.status === 503 && !error.message.includes('PRIVATE_PROVIDER_SENTINEL'));
  assert.throws(() => failed.verify(rejectedCode));
});
