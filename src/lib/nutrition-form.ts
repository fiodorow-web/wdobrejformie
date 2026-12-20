import { nutritionSteps } from '@/content/nutrition-form';
import type { FormStep, Question } from '@/content/nutrition-form';

/**
 * Rules of the nutrition questionnaire, shared by the page and the server.
 *
 * Plain functions over the question list rather than a Zod schema: the browser
 * needs them too, and importing Zod there costs ~290 KB (see contact-form.ts).
 */

export type Answers = Record<string, string | string[]>;
export type AnswerErrors = Record<string, string>;

export type NutritionResult =
  | { status: 'success' }
  | { status: 'error'; message: string; errors?: AnswerErrors };

export const detailKey = (id: string) => `${id}.detail`;
export const rowKey = (id: string, row: number) => `${id}.${row}`;

const MAX_TEXT = 200;
const MAX_LONG = 2000;

export function textOf(answers: Answers, key: string): string {
  const value = answers[key];
  return typeof value === 'string' ? value : '';
}

export function listOf(answers: Answers, key: string): string[] {
  const value = answers[key];
  return Array.isArray(value) ? value : [];
}

/** Whether the option that opens a question's text field is chosen. */
export function detailOpen(question: Question, answers: Answers): boolean {
  if (question.kind !== 'single' && question.kind !== 'multi') return false;
  if (!question.detail) return false;
  return question.kind === 'multi'
    ? listOf(answers, question.id).includes(question.detail.when)
    : textOf(answers, question.id) === question.detail.when;
}

/** "12,5" → 12.5; NaN for anything that is not a plain number. */
function toNumber(value: string): number {
  return /^\d+([.,]\d+)?$/.test(value) ? Number(value.replace(',', '.')) : Number.NaN;
}

/** Birth date is kept as "day|month|year", exactly as typed into three fields. */
export function parseBirthDate(value: string): Date | null {
  const [day, month, year] = value.split('|').map((part) => Number(part));
  if (!day || !month || !year) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  const exists = date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return exists && year >= 1900 && date.getTime() < Date.now() ? date : null;
}

/**
 * Keeps only what the form can produce: known questions, offered options,
 * capped text. Everything else a request may carry is dropped, so nothing
 * unexpected reaches the e-mail.
 */
export function cleanAnswers(raw: unknown): Answers {
  const source = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const clean: Answers = {};

  const text = (key: string, max: number) => {
    const value = source[key];
    if (typeof value === 'string' && value.trim()) clean[key] = value.trim().slice(0, max);
  };
  const oneOf = (key: string, options: readonly string[]) => {
    const value = source[key];
    if (typeof value === 'string' && options.includes(value)) clean[key] = value;
  };

  for (const question of nutritionSteps.flatMap((step) => step.questions)) {
    switch (question.kind) {
      case 'text':
      case 'birthdate':
        text(question.id, MAX_TEXT);
        break;
      case 'long':
        text(question.id, MAX_LONG);
        break;
      case 'time': {
        const value = source[question.id];
        if (typeof value === 'string' && /^\d{2}:\d{2}$/.test(value)) clean[question.id] = value;
        break;
      }
      case 'single':
        oneOf(question.id, question.options);
        break;
      case 'multi': {
        const value = source[question.id];
        if (!Array.isArray(value)) break;
        // Filtering the options, not the answer, also settles order and duplicates.
        const chosen = question.options.filter((option) => value.includes(option));
        if (chosen.length) clean[question.id] = chosen.slice(0, question.max);
        break;
      }
      case 'grid':
        question.rows.forEach((_, row) => oneOf(rowKey(question.id, row), question.options));
        break;
    }
    if (detailOpen(question, clean)) text(detailKey(question.id), MAX_LONG);
  }

  return clean;
}

function checkQuestion(question: Question, answers: Answers): string | null {
  const value = textOf(answers, question.id).trim();

  if (question.kind === 'birthdate') {
    const empty = !value.replaceAll('|', '');
    if (empty) return question.required ? 'Podaj datę urodzenia.' : null;
    return parseBirthDate(value) ? null : 'Sprawdź datę — podaj dzień, miesiąc i pełny rok.';
  }

  if (question.required && !value) return 'Uzupełnij to pole.';
  if (!value) return null;

  const number = toNumber(value);
  if (question.id === 'weight' && !(number >= 10 && number <= 400)) {
    return 'Podaj wagę w kilogramach, na przykład 72,5.';
  }
  if (question.id === 'height' && !(number >= 50 && number <= 250)) {
    return 'Podaj wzrost w centymetrach, na przykład 168.';
  }
  if (question.id === 'phone' && value.replace(/\D/g, '').length < 9) {
    return 'Podaj numer telefonu — co najmniej 9 cyfr.';
  }
  return null;
}

export function validateStep(step: FormStep, answers: Answers): AnswerErrors {
  const errors: AnswerErrors = {};
  for (const question of step.questions) {
    const message = checkQuestion(question, answers);
    if (message) errors[question.id] = message;
  }
  return errors;
}

export function validateAll(answers: Answers): AnswerErrors {
  return Object.assign({}, ...nutritionSteps.map((step) => validateStep(step, answers)));
}
