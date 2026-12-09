/* global process */
import fs from 'node:fs/promises';
import { createServer } from 'node:http';
import { signInEmail, contactEmail } from '../security/emailTemplates.js';
if (process.argv.slice(2).some(arg => arg !== '--serve')) throw new Error('Only --serve is supported.');
const directory = new URL('../.local-state/email-previews/', import.meta.url);
await fs.mkdir(directory, { recursive: true });
const previews = {
  'admin-sign-in': signInEmail('174826'),
  'contact-message': contactEmail({ name: 'Synthetic visitor', email: 'visitor@example.test', subject: 'A sample project enquiry', message: 'Hello Shalom,\n\nThis is a synthetic preview of a contact message. No email has been sent.\n\nThank you.' }),
};
for (const [name, mail] of Object.entries(previews)) {
  await fs.writeFile(new URL(name + '.html', directory), mail.html);
  await fs.writeFile(new URL(name + '.txt', directory), mail.text);
}
console.log('Synthetic HTML/text previews saved in ignored .local-state/email-previews. No mail or provider connection.');
if (process.argv.includes('--serve')) {
  const routes = Object.fromEntries(Object.entries(previews).map(([name, mail]) => ['/' + name, mail.html]));
  routes['/'] = '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Synthetic email previews</title><body style="font:16px Arial,sans-serif;background:#f1f5f9"><h1>Synthetic email previews</h1><p>No email is sent. These sample codes cannot sign in.</p><p><a href="/admin-sign-in">Sign-in email</a> · <a href="/contact-message">Contact notification</a></p><div style="display:flex;gap:16px;flex-wrap:wrap"><section><h2>Sign-in at 390px</h2><iframe title="Sign-in email at 390px" src="/admin-sign-in" width="390" height="844" style="border:0;max-width:100%"></iframe></section><section><h2>Contact at 768px</h2><iframe title="Contact email at 768px" src="/contact-message" width="768" height="844" style="border:0;max-width:100%"></iframe></section></div></body></html>';
  createServer((req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; frame-src 'self'; frame-ancestors 'self'; form-action 'none'; base-uri 'none'");
    res.statusCode = Object.hasOwn(routes, req.url) ? 200 : 404;
    res.end(Object.hasOwn(routes, req.url) ? routes[req.url] : 'Not found');
  }).listen(3007, '127.0.0.1', () => console.log('Synthetic email preview: http://localhost:3007/ (loopback only).'));
}
