import { Resend } from 'resend';
import { site } from '@/content/site';

/**
 * Server-only plumbing shared by the site's forms: spam check, escaping and the
 * one way a message leaves for the poradnia's inbox.
 */

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export async function verifyTurnstile(token: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  // No secret configured (local dev, preview before keys land) — skip the check
  // rather than blocking every submission. Production sets the variable.
  if (!secret) return true;
  if (!token) return false;

  const response = await fetch(TURNSTILE_VERIFY_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ secret, response: token }),
  });

  if (!response.ok) return false;
  const result = (await response.json()) as { success: boolean };
  return result.success;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Sends to the poradnia. False when it did not go out; the reason is in the server log. */
export async function sendToPractice(message: {
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('sendToPractice: RESEND_API_KEY is not configured');
    return false;
  }

  try {
    const { error } = await new Resend(apiKey).emails.send({
      // `||`, not `??`: a variable left empty in Vercel arrives as '', and an
      // empty sender makes Resend reject every message.
      from: process.env.CONTACT_FROM_EMAIL || 'Formularz <formularz@wdobrejformie.net>',
      to: site.email,
      ...message,
    });
    if (error) console.error('sendToPractice: Resend rejected the message', error);
    return !error;
  } catch (error) {
    console.error('sendToPractice: unexpected failure', error);
    return false;
  }
}
