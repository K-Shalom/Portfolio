import { escapeHtml } from './html.js';

// Inline styles and presentation tables work without images, scripts or remote fonts.
const palette = Object.freeze({ background: '#f1f5f9', surface: '#ffffff', text: '#0f172a', muted: '#475569', border: '#e2e8f0', accent: '#ff9500', code: '#fff7ed' });
function frame({ title, preheader, content, footer }) {
  const p = palette;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:${p.background};color:${p.text};font-family:Arial,Helvetica,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${p.background}"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${p.surface}" style="max-width:560px;table-layout:fixed;border:1px solid ${p.border};border-top:4px solid ${p.accent};">
<tr><td style="padding:28px 24px 20px;"><p style="margin:0;font-size:13px;line-height:20px;font-weight:bold;letter-spacing:2px;color:${p.text};">KS · SHALOM</p><p style="margin:5px 0 0;font-size:11px;line-height:18px;letter-spacing:1px;color:${p.muted};">PORTFOLIO / CONTENT STUDIO</p></td></tr>
<tr><td style="padding:0 24px 28px;word-break:break-word;"><h1 style="margin:0 0 16px;font-size:26px;line-height:34px;color:${p.text};">${escapeHtml(title)}</h1>${content}</td></tr>
<tr><td style="padding:18px 24px;border-top:1px solid ${p.border};"><p style="margin:0;color:${p.muted};font-size:12px;line-height:20px;">${escapeHtml(footer)}</p></td></tr>
</table><p style="margin:18px 0 0;font-size:11px;line-height:18px;color:${p.muted};">Shalom Kubwimbabazi · Portfolio</p>
</td></tr></table></body></html>`;
}
const paragraph = content => `<p style="margin:0 0 16px;font-size:15px;line-height:24px;color:${palette.muted};">${content}</p>`;

export function signInEmail(code, otpMs = 600000) {
  if (typeof code !== 'string' || code.length !== 6 || !/^\d{6}$/.test(code) || !Number.isFinite(otpMs) || otpMs <= 0) throw new Error('Invalid sign-in email input.');
  const seconds = Math.ceil(otpMs / 1000);
  const duration = seconds % 60 === 0 ? `${seconds / 60} minute${seconds === 60 ? '' : 's'}` : `${seconds} seconds`;
  return {
    subject: 'Portfolio administrator sign-in code',
    text: `Your administrator code is ${code}. It expires in ${duration}.\n\nEnter it in the Content studio sign-in form you opened. This code can be used once. Never share or forward it.\n\nIf you did not request this code, you can ignore this email.`,
    html: frame({ title: 'Your sign-in code', preheader: 'Use your one-time code to sign in to Content studio.',
      content: paragraph('Enter this one-time code in the Content studio sign-in form you opened.') +
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" bgcolor="${palette.code}" style="padding:22px 8px;border:1px solid ${palette.border};"><p style="margin:0;font-family:Consolas,Menlo,monospace;font-size:32px;line-height:40px;font-weight:bold;letter-spacing:5px;color:${palette.text};">${code}</p></td></tr></table>` +
        `<p style="margin:16px 0;font-size:14px;line-height:22px;color:${palette.text};">Expires in <strong>${duration}</strong> · One use only</p>` + paragraph('Never share or forward this code. No one needs it to review your portfolio.'),
      footer: 'If you did not request this code, you can ignore this email.' }),
  };
}

export function contactEmail(fields) {
  const { name, email, subject, message } = fields;
  const row = (label, value) => `<p style="margin:0 0 14px;font-size:14px;line-height:22px;"><strong style="color:${palette.muted};">${label}</strong><br>${escapeHtml(value)}</p>`;
  return {
    subject: '[Portfolio Contact] ' + subject,
    text: `New portfolio message\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}\n\nUse Reply to respond to the sender.`,
    html: frame({ title: 'New portfolio message', preheader: 'A visitor sent a message through your portfolio contact form.',
      content: row('From', name) + row('Email', email) + row('Subject', subject) +
        `<div style="padding:16px;border:1px solid ${palette.border};font-size:15px;line-height:25px;color:${palette.text};overflow-wrap:anywhere;">${escapeHtml(message).replace(/\r?\n/g, '<br>')}</div>`,
      footer: 'Use Reply in your email app to respond to the sender.' }),
  };
}
