import { nutritionSteps } from '@/content/nutrition-form';
import type { Question } from '@/content/nutrition-form';
import { emailHeading, emailLayout, emailRows, phoneHref } from './email-layout';
import { detailKey, detailOpen, listOf, parseBirthDate, rowKey, textOf } from './nutrition-form';
import type { Answers } from './nutrition-form';

const NO_ANSWER = 'bez odpowiedzi';

function ageOn(birth: Date, today: Date): number {
  const beforeBirthday =
    today.getMonth() < birth.getUTCMonth() ||
    (today.getMonth() === birth.getUTCMonth() && today.getDate() < birth.getUTCDate());
  return today.getFullYear() - birth.getUTCFullYear() - (beforeBirthday ? 1 : 0);
}

/** One answer as plain text; '' when the patient left the question out. */
function answerText(question: Question, answers: Answers): string {
  switch (question.kind) {
    case 'text': {
      const value = textOf(answers, question.id);
      return value && question.unit ? `${value} ${question.unit}` : value;
    }
    case 'birthdate': {
      const date = parseBirthDate(textOf(answers, question.id));
      if (!date) return '';
      const written = date.toLocaleDateString('pl-PL', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      });
      return `${written} (wiek: ${ageOn(date, new Date())})`;
    }
    case 'grid':
      return question.rows
        .map((row, index) => [row, textOf(answers, rowKey(question.id, index))])
        .filter(([, value]) => value)
        .map(([row, value]) => `${row}: ${value.toLowerCase()}`)
        .join('\n');
    case 'single':
    case 'multi': {
      const chosen =
        question.kind === 'multi'
          ? listOf(answers, question.id).join(', ')
          : textOf(answers, question.id);
      const detail = detailOpen(question, answers) ? textOf(answers, detailKey(question.id)) : '';
      return detail ? `${chosen}: ${detail}` : chosen;
    }
    default:
      return textOf(answers, question.id);
  }
}

/**
 * The questionnaire as the poradnia reads it: the same sections as on the page,
 * question on the left, answer on the right. Skipped questions stay visible in
 * grey, because those are the ones to ask about during the visit.
 */
export function nutritionEmail(answers: Answers): { subject: string; html: string; text: string } {
  const name = textOf(answers, 'name');
  const phone = textOf(answers, 'phone');

  const sections = nutritionSteps.map((step) => ({
    title: step.short ?? step.title,
    rows: step.questions.map((question) => ({
      label: question.short ?? question.label,
      value: answerText(question, answers),
    })),
  }));

  const html = emailLayout({
    eyebrow: 'Formularz żywieniowy',
    title: name,
    // No answers here: this line shows up in phone notifications.
    preview: 'Pacjent wypełnił formularz przed konsultacją wstępną.',
    actions: [{ label: `Zadzwoń: ${phone}`, href: phoneHref(phone) }],
    body: sections
      .map(({ title, rows }) => emailHeading(title) + emailRows(rows, NO_ANSWER))
      .join(''),
    footer:
      'Pacjent zaakceptował regulamin poradni i wyraził zgodę na przetwarzanie danych osobowych, w tym danych o zdrowiu. Ta wiadomość zawiera dane wrażliwe — nie przekazuj jej dalej.',
  });

  const text = sections
    .map(
      ({ title, rows }) =>
        `${title.toUpperCase()}\n${rows
          .map(({ label, value }) => `${label}: ${value ? value.replace(/\n/g, '; ') : NO_ANSWER}`)
          .join('\n')}`,
    )
    .join('\n\n');

  return { subject: `Formularz żywieniowy — ${name}`, html, text };
}
