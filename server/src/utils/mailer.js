import nodemailer from 'nodemailer';

// Email is optional. Without SMTP_HOST the email is printed in the server console instead,
// so password reset and email verification still work while developing.
export function emailEnabled() {
  return Boolean(process.env.SMTP_HOST);
}

let transporter;
function getTransporter() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT) || 587;
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  }
  return transporter;
}

export function appUrl(path) {
  const base = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');
  return `${base}${path}`;
}

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// sendMail({ to, subject, intro, buttonText, link, outro })
export async function sendMail({ to, subject, intro, buttonText, link, outro }) {
  const text = `${intro}\n\n${buttonText}: ${link}\n\n${outro}\n\n- ITStudyHub`;

  if (!emailEnabled()) {
    console.log(`\n[email not configured: printing instead]\nTo: ${to}\nSubject: ${subject}\n\n${text}\n`);
    return { delivered: false };
  }

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#1b1f33">
      <h2 style="color:#4f46e5">ITStudyHub</h2>
      <p>${escapeHtml(intro)}</p>
      <p><a href="${escapeHtml(link)}" style="display:inline-block;background:#4f46e5;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">${escapeHtml(buttonText)}</a></p>
      <p style="color:#666;font-size:13px">${escapeHtml(outro)}</p>
      <p style="color:#999;font-size:12px">If the button does not work, open this link: ${escapeHtml(link)}</p>
    </div>`;

  await getTransporter().sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    html,
  });
  return { delivered: true };
}
