import { normalizeEmail } from '@lib/certificates/names';
import { paymentStatus } from '@lib/certificates/registration';
import { resendApiKey, resendFrom } from '@lib/config';
import { CONTACT_EMAILS } from '@lib/site';
import { brandedEmail } from './template';

export type MailPerson = {
  email: string | null;
  paymentStatus: string;
  revokedAt: Date | null;
};

export type MailGroup = 'todos' | 'paid' | 'unpaid';

export function cleanSubject(value: string): string {
  return value.replace(/[\r\n]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 150);
}

export function mailRecipients(people: MailPerson[], group: MailGroup): { to: string[]; withoutEmail: number } {
  const seen = new Set<string>();
  const to: string[] = [];
  let withoutEmail = 0;
  for (const person of people) {
    if (person.revokedAt) continue;
    if (group !== 'todos' && paymentStatus(person.paymentStatus) !== group) continue;
    const email = person.email ? normalizeEmail(person.email) : null;
    if (!email) {
      withoutEmail += 1;
      continue;
    }
    if (seen.has(email)) continue;
    seen.add(email);
    to.push(email);
  }
  return { to, withoutEmail };
}

type SendResult = { sent: number; error?: string };

export async function sendBrandedEmails(input: {
  to: string[];
  subject: string;
  text: string;
  year: number;
  replyTo?: string;
  cta?: { href: string; label: string };
}): Promise<SendResult> {
  const key = resendApiKey();
  const from = resendFrom();
  if (!key || !from) return { sent: 0, error: 'config' };
  const subject = cleanSubject(input.subject);
  const text = input.text.trim();
  if (!subject || !text || input.to.length === 0) return { sent: 0, error: 'empty' };
  const html = brandedEmail(text, input.year, input.cta);
  const replyTo = input.replyTo || CONTACT_EMAILS[0]?.email;
  let sent = 0;
  for (let index = 0; index < input.to.length; index += 100) {
    const chunk = input.to.slice(index, index + 100);
    const response = await fetch('https://api.resend.com/emails/batch', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(
        chunk.map((to) => ({
          from,
          to: [to],
          subject,
          html,
          text,
          reply_to: replyTo,
        })),
      ),
    });
    if (!response.ok) return { sent, error: 'failed' };
    sent += chunk.length;
  }
  return { sent };
}
