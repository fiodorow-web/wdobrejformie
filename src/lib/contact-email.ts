import type { ContactInput } from './validation';
import { emailHeading, emailLayout, emailMessage, emailRows, phoneHref } from './email-layout';

/** A contact form message as the poradnia reads it: who, what about, and how to answer. */
export function contactEmail(input: ContactInput): { subject: string; html: string; text: string } {
  const { name, email, phone, message } = input;
  const isOnline = input.subject === 'on-line';
  const topic = isOnline ? 'Konsultacja on-line' : input.subject;
  // The [ON-LINE] tag makes remote patients stand out: they were promised an answer in 24 h.
  const subject = `${isOnline ? '[ON-LINE] ' : ''}${topic} — ${name}`;

  const replyHref = `mailto:${encodeURIComponent(email).replace('%40', '@')}?subject=${encodeURIComponent(`Re: ${topic}`)}`;

  const html = emailLayout({
    eyebrow: topic,
    title: name,
    preview: message.slice(0, 120),
    actions: [
      { label: 'Odpowiedz mailem', href: replyHref },
      ...(phone ? [{ label: `Zadzwoń: ${phone}`, href: phoneHref(phone) }] : []),
    ],
    body: [
      emailHeading('Wiadomość'),
      emailMessage(message),
      emailHeading('Kontakt'),
      emailRows(
        [
          { label: 'Imię i nazwisko', value: name },
          { label: 'E-mail', value: email, href: replyHref },
          { label: 'Telefon', value: phone ?? '', href: phone ? phoneHref(phone) : undefined },
          { label: 'Temat', value: topic },
        ],
        'nie podano',
      ),
    ].join(''),
    footer: `Wiadomość z formularza kontaktowego na stronie. ${
      isOnline ? 'Na stronie obiecujemy odpowiedź w ciągu 24 godzin. ' : ''
    }Zwykłe „Odpowiedz” w poczcie też trafi do tej osoby, na adres ${email}.`,
  });

  const text = [
    message,
    '',
    `Imię i nazwisko: ${name}`,
    `E-mail: ${email}`,
    `Telefon: ${phone || 'nie podano'}`,
    `Temat: ${topic}`,
  ].join('\n');

  return { subject, html, text };
}
