import fs from 'node:fs';
import path from 'node:path';
import nodemailer from 'nodemailer';
import env, { LOG_DIR } from '../config/env.js';

let transporter;

function getTransporter() {
  if (transporter) return transporter;
  if (env.mail.host) {
    transporter = nodemailer.createTransport({
      host: env.mail.host,
      port: env.mail.port,
      secure: env.mail.secure,
      auth: env.mail.user ? { user: env.mail.user, pass: env.mail.pass } : undefined,
    });
  } else {
    // No SMTP configured: build the message but don't send it (written to logs/mail.log below).
    transporter = nodemailer.createTransport({ jsonTransport: true });
  }
  return transporter;
}

/**
 * Sends an email. Failures are logged, never thrown, so an email problem
 * can't break checkout or status updates (same behaviour as the Laravel app).
 */
export async function sendMail({ to, subject, html }) {
  try {
    await getTransporter().sendMail({ from: env.mail.from, to, subject, html });
    if (!env.mail.host) {
      fs.mkdirSync(LOG_DIR, { recursive: true });
      const entry = `[${new Date().toISOString()}] To: ${to} | Subject: ${subject}\n${html}\n${'-'.repeat(80)}\n`;
      await fs.promises.appendFile(path.join(LOG_DIR, 'mail.log'), entry);
    }
    return true;
  } catch (err) {
    console.error(`Failed to send email "${subject}" to ${to}: ${err.message}`);
    return false;
  }
}
