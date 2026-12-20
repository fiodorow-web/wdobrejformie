'use server';

import { contactSchema } from '@/lib/validation';
import type { ContactState } from '@/lib/contact-form';
import { contactEmail } from '@/lib/contact-email';
import { sendToPractice, verifyTurnstile } from '@/lib/mail';
import { site } from '@/content/site';

export async function submitContact(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const parsed = contactSchema.safeParse({
    name: formData.get('name') ?? '',
    email: formData.get('email') ?? '',
    phone: formData.get('phone') ?? '',
    subject: formData.get('subject') ?? '',
    message: formData.get('message') ?? '',
    consent: formData.get('consent') ?? '',
    company: formData.get('company') ?? '',
  });

  if (!parsed.success) {
    const errors: ContactState['errors'] = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === 'string' && !(field in errors)) {
        Object.assign(errors, { [field]: issue.message });
      }
    }
    return { status: 'error', message: 'Popraw zaznaczone pola i wyślij ponownie.', errors };
  }

  // Honeypot filled → silently accept so the bot does not learn it was caught.
  if (parsed.data.company) {
    return { status: 'success', message: 'Dziękujemy, wiadomość została wysłana.' };
  }

  const captchaOk = await verifyTurnstile(formData.get('cf-turnstile-response') as string | null);
  if (!captchaOk) {
    return {
      status: 'error',
      message: 'Weryfikacja antyspamowa nie powiodła się. Odśwież stronę i spróbuj ponownie.',
      errors: { captcha: 'Nie udało się potwierdzić, że nie jesteś robotem.' },
    };
  }

  const sent = await sendToPractice({
    ...contactEmail(parsed.data),
    replyTo: parsed.data.email,
  });

  if (!sent) {
    return {
      status: 'error',
      message: `Nie udało się wysłać wiadomości. Zadzwoń do nas: ${site.phone}.`,
    };
  }

  return {
    status: 'success',
    message:
      parsed.data.subject === 'on-line'
        ? `Dziękujemy. ${site.onlineReplyPromise}`
        : 'Dziękujemy — wiadomość dotarła. Odezwiemy się najszybciej, jak to możliwe.',
  };
}
