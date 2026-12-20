'use server';

import { cleanAnswers, validateAll } from '@/lib/nutrition-form';
import type { NutritionResult } from '@/lib/nutrition-form';
import { nutritionEmail } from '@/lib/nutrition-email';
import { sendToPractice, verifyTurnstile } from '@/lib/mail';
import { site } from '@/content/site';

/**
 * Sends the filled-in questionnaire to the poradnia. Nothing is stored on the
 * site, and the answers — health data — never go into the server log.
 */
export async function submitNutritionForm(submission: {
  answers: unknown;
  terms: boolean;
  consent: boolean;
  /** Honeypot, see validation.ts. */
  company: string;
  captcha: string | null;
}): Promise<NutritionResult> {
  // Honeypot filled → silently accept so the bot does not learn it was caught.
  if (submission.company) return { status: 'success' };

  const answers = cleanAnswers(submission.answers);
  const errors = validateAll(answers);
  if (submission.terms !== true) errors.terms = 'Zaakceptuj regulamin, żeby wysłać formularz.';
  if (submission.consent !== true) {
    errors.consent = 'Bez tej zgody nie możemy przyjąć formularza.';
  }
  if (Object.keys(errors).length) {
    return { status: 'error', message: 'Popraw zaznaczone pola i wyślij ponownie.', errors };
  }

  if (!(await verifyTurnstile(submission.captcha))) {
    return {
      status: 'error',
      message: 'Weryfikacja antyspamowa nie powiodła się. Poczekaj chwilę i wyślij ponownie.',
    };
  }

  if (!(await sendToPractice(nutritionEmail(answers)))) {
    return {
      status: 'error',
      message: `Nie udało się wysłać formularza. Twoje odpowiedzi są nadal na tej stronie — spróbuj ponownie za chwilę albo zadzwoń: ${site.phone}.`,
    };
  }

  return { status: 'success' };
}
