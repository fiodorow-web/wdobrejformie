'use client';

import Script from 'next/script';
import { useEffect, useId, useRef, useState, useSyncExternalStore, useTransition } from 'react';
import type { FormEvent } from 'react';
import { Check, CircleCheck } from 'lucide-react';
import { Button, Checkbox, Input, Textarea } from '@/components/ds';
import { submitNutritionForm } from '@/app/actions/nutrition';
import { nutritionSteps } from '@/content/nutrition-form';
import type { ChoiceQuestion, GridQuestion, Question } from '@/content/nutrition-form';
import { detailKey, detailOpen, listOf, rowKey, textOf, validateStep } from '@/lib/nutrition-form';
import type { AnswerErrors, Answers } from '@/lib/nutrition-form';
import styles from './NutritionForm.module.css';

const DRAFT_KEY = 'wdf-formularz-zywieniowy';
const LAST_STEP = nutritionSteps.length - 1;
const MONTHS = [
  'stycznia',
  'lutego',
  'marca',
  'kwietnia',
  'maja',
  'czerwca',
  'lipca',
  'sierpnia',
  'września',
  'października',
  'listopada',
  'grudnia',
];

interface Draft {
  answers: Answers;
  step: number;
  /** Furthest step reached — everything up to it can be revisited. */
  reached: number;
}

const EMPTY_DRAFT: Draft = { answers: {}, step: 0, reached: 0 };

/**
 * Drafts live in sessionStorage: a refresh, or a phone reloading the tab, must
 * not cost a patient forty answers, but health data should not outlive the tab
 * on a shared computer the way localStorage would.
 */
function readDraft(): Draft {
  try {
    const saved = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? 'null') as Partial<Draft> | null;
    if (!saved?.answers) return EMPTY_DRAFT;
    const within = (value: unknown) => Math.min(Math.max(Number(value) || 0, 0), LAST_STEP);
    return { answers: saved.answers, step: within(saved.step), reached: within(saved.reached) };
  } catch {
    return EMPTY_DRAFT;
  }
}

function writeDraft(draft: Draft | null) {
  try {
    if (draft) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    else sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // Storage blocked or full — the form works without drafts.
  }
}

const subscribeNever = () => () => {};

/** The server renders an empty first step; the browser remounts it with the draft, if any. */
export function NutritionForm() {
  const inBrowser = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  return <Wizard key={String(inBrowser)} restore={inBrowser} />;
}

function Wizard({ restore }: { restore: boolean }) {
  const [draft, setDraft] = useState<Draft>(() => (restore ? readDraft() : EMPTY_DRAFT));
  const [errors, setErrors] = useState<AnswerErrors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [terms, setTerms] = useState(false);
  const [consent, setConsent] = useState(false);
  const [pending, startTransition] = useTransition();

  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const { answers, step, reached } = draft;
  const current = nutritionSteps[step];
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (restore) writeDraft(sent ? null : draft);
  }, [restore, draft, sent]);

  // A new step starts at its heading, for the eyes and for a screen reader.
  useEffect(() => {
    if (!moved.current) return;
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ block: 'start' });
  }, [step, sent]);

  const setAnswer = (key: string, value: string | string[]) => {
    setDraft((previous) => ({ ...previous, answers: { ...previous.answers, [key]: value } }));
    setErrors((previous) => {
      const rest = { ...previous };
      delete rest[key];
      return rest;
    });
  };

  const goTo = (next: number) => {
    moved.current = true;
    setFailure(null);
    setDraft((previous) => ({
      ...previous,
      step: next,
      reached: Math.max(previous.reached, next),
    }));
  };

  const showErrors = (found: AnswerErrors) => {
    setErrors(found);
    // Wait for the messages to render, then put the cursor in the first bad field.
    requestAnimationFrame(() => {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    });
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const found = validateStep(current, answers);
    if (Object.keys(found).length) return showErrors(found);
    if (step < LAST_STEP) return goTo(step + 1);

    const data = new FormData(event.currentTarget);
    setFailure(null);
    startTransition(async () => {
      const result = await submitNutritionForm({
        answers,
        terms,
        consent,
        company: String(data.get('company') ?? ''),
        captcha: data.get('cf-turnstile-response') as string | null,
      }).catch(() => ({
        status: 'error' as const,
        message: 'Brak połączenia. Sprawdź internet i wyślij ponownie — odpowiedzi nie zginęły.',
        errors: undefined,
      }));

      if (result.status === 'success') {
        moved.current = true;
        setSent(true);
        return;
      }

      // A Turnstile token works once; get a fresh one for the next attempt.
      (window as { turnstile?: { reset: () => void } }).turnstile?.reset();

      const failed = result.errors ?? {};
      const badStep = nutritionSteps.findIndex((entry) =>
        entry.questions.some((question) => failed[question.id]),
      );
      if (badStep >= 0 && badStep !== step) goTo(badStep);
      setFailure(result.message);
      showErrors(failed);
    });
  };

  if (sent) {
    return (
      <div className={styles.done}>
        <CircleCheck size={48} strokeWidth={1.5} aria-hidden="true" className={styles.doneIcon} />
        <h2 ref={headingRef} tabIndex={-1} className={styles.stepTitle}>
          Dziękujemy, formularz dotarł do poradni
        </h2>
        <p className={styles.stepLead}>
          Przejrzymy Twoje odpowiedzi i wrócimy do nich razem podczas wizyty. Sprawdź jeszcze, jak
          przygotować się do badania składu ciała.
        </p>
        <Button href="/przygotowanie-do-wizyty">Przygotuj się do wizyty</Button>
      </div>
    );
  }

  return (
    <div className={styles.layout}>
      <nav className={styles.steps} aria-label="Części formularza">
        <ol>
          {nutritionSteps.map((entry, index) => (
            <li key={entry.id}>
              <button
                type="button"
                className={styles.stepLink}
                aria-current={index === step ? 'step' : undefined}
                disabled={index > reached}
                onClick={() => goTo(index)}
              >
                <span className={styles.stepNumber} aria-hidden="true">
                  {index < reached && index !== step ? (
                    <Check size={16} strokeWidth={2.5} />
                  ) : (
                    index + 1
                  )}
                </span>
                {entry.title}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <form ref={formRef} className={styles.card} onSubmit={onSubmit} noValidate>
        <div className={styles.progress}>
          <p className={styles.progressText}>
            Krok {step + 1} z {nutritionSteps.length}
          </p>
          <div className={styles.track} aria-hidden="true">
            <span style={{ width: `${((step + 1) / nutritionSteps.length) * 100}%` }} />
          </div>
        </div>

        <h2 ref={headingRef} tabIndex={-1} className={styles.stepTitle}>
          {current.title}
        </h2>
        {current.lead && <p className={styles.stepLead}>{current.lead}</p>}

        <div className={styles.questions}>
          {current.questions.map((question) => (
            <Field
              key={question.id}
              question={question}
              answers={answers}
              error={errors[question.id]}
              onAnswer={setAnswer}
            />
          ))}
        </div>

        {/* Kept mounted on every step: Turnstile only looks for its box once, on load. */}
        <div className={styles.consents} hidden={step !== LAST_STEP}>
          <Checkbox
            required
            checked={terms}
            onChange={(event) => setTerms(event.target.checked)}
            error={terms ? undefined : errors.terms}
            label={
              <>
                Akceptuję{' '}
                <a href="/regulamin" target="_blank" rel="noopener">
                  regulamin poradni
                  <span className="visually-hidden"> (otwiera się w nowej karcie)</span>
                </a>
                . *
              </>
            }
          />
          <Checkbox
            required
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            error={consent ? undefined : errors.consent}
            label={
              <>
                Wyrażam zgodę na przetwarzanie moich danych osobowych, w tym danych o zdrowiu
                podanych w formularzu, w celu przygotowania konsultacji i opracowania diety,
                zgodnie z{' '}
                <a href="/polityka-prywatnosci" target="_blank" rel="noopener">
                  polityką prywatności
                  <span className="visually-hidden"> (otwiera się w nowej karcie)</span>
                </a>
                . *
              </>
            }
          />
          {siteKey && (
            <>
              <Script
                src="https://challenges.cloudflare.com/turnstile/v0/api.js"
                strategy="lazyOnload"
              />
              <div className="cf-turnstile" data-sitekey={siteKey} data-language="pl" />
            </>
          )}
        </div>

        <div className={styles.honeypot} aria-hidden="true">
          <label htmlFor="nutrition-company">Nazwa firmy</label>
          <input
            id="nutrition-company"
            name="company"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div role="status">{failure && <p className={styles.failure}>{failure}</p>}</div>

        <div className={styles.actions}>
          {step > 0 && (
            <Button variant="secondary" onClick={() => goTo(step - 1)} disabled={pending}>
              Wstecz
            </Button>
          )}
          <Button type="submit" disabled={pending}>
            {step < LAST_STEP ? 'Dalej' : pending ? 'Wysyłanie…' : 'Wyślij formularz'}
          </Button>
        </div>
      </form>
    </div>
  );
}

interface FieldProps<Q extends Question = Question> {
  question: Q;
  answers: Answers;
  error?: string;
  onAnswer: (key: string, value: string | string[]) => void;
}

function Field({ question, answers, error, onAnswer }: FieldProps) {
  const value = textOf(answers, question.id);
  const shared = {
    label: question.label,
    hint: question.hint,
    required: question.required,
    error,
    value,
  };

  switch (question.kind) {
    case 'text':
      return (
        <div className={styles.half}>
          <Input
            {...shared}
            type={question.input === 'tel' ? 'tel' : 'text'}
            inputMode={question.input}
            autoComplete={question.autoComplete ?? 'off'}
            maxLength={200}
            onChange={(event) => onAnswer(question.id, event.target.value)}
          />
        </div>
      );
    case 'time':
      return (
        <div className={styles.half}>
          <Input
            {...shared}
            type="time"
            onChange={(event) => onAnswer(question.id, event.target.value)}
          />
        </div>
      );
    case 'long':
      return (
        <Textarea
          {...shared}
          rows={3}
          maxLength={2000}
          onChange={(event) => onAnswer(question.id, event.target.value)}
        />
      );
    case 'birthdate':
      return <BirthDate question={question} answers={answers} error={error} onAnswer={onAnswer} />;
    case 'grid':
      return <Grid question={question} answers={answers} onAnswer={onAnswer} />;
    default:
      return <Choice question={question} answers={answers} onAnswer={onAnswer} />;
  }
}

/**
 * Three fields instead of a calendar. The Google Form had to explain how to
 * reach the year in its date picker; typing a birth date is simply faster.
 */
function BirthDate({ question, answers, error, onAnswer }: FieldProps) {
  const id = useId();
  const [day = '', month = '', year = ''] = textOf(answers, question.id).split('|');
  const set = (next: { day?: string; month?: string; year?: string }) =>
    onAnswer(question.id, [next.day ?? day, next.month ?? month, next.year ?? year].join('|'));
  const digits = (value: string) => value.replace(/\D/g, '');
  const state = {
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
    required: question.required,
    className: styles.dateControl,
  };

  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>
        {question.label}
        <span className={styles.required} aria-hidden="true">
          {' *'}
        </span>
      </legend>
      <div className={styles.date}>
        <label>
          <span>Dzień</span>
          <input
            {...state}
            type="text"
            inputMode="numeric"
            autoComplete="bday-day"
            maxLength={2}
            value={day}
            onChange={(event) => set({ day: digits(event.target.value) })}
          />
        </label>
        <label>
          <span>Miesiąc</span>
          <select
            {...state}
            autoComplete="bday-month"
            value={month}
            onChange={(event) => set({ month: event.target.value })}
          >
            <option value="">Wybierz</option>
            {MONTHS.map((name, index) => (
              <option key={name} value={index + 1}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Rok</span>
          <input
            {...state}
            type="text"
            inputMode="numeric"
            autoComplete="bday-year"
            maxLength={4}
            value={year}
            onChange={(event) => set({ year: digits(event.target.value) })}
          />
        </label>
      </div>
      {error && (
        <span className={styles.error} id={`${id}-error`}>
          {error}
        </span>
      )}
    </fieldset>
  );
}

function Choice({ question, answers, onAnswer }: FieldProps<ChoiceQuestion>) {
  const multi = question.kind === 'multi';
  const chosen = multi ? listOf(answers, question.id) : [textOf(answers, question.id)];
  const full = question.max !== undefined && chosen.length >= question.max;
  const hint = question.hint ?? (multi ? 'Możesz zaznaczyć kilka.' : undefined);

  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>
        {question.label}
        {hint && <span className={styles.hint}>{hint}</span>}
      </legend>
      <div className={styles.chips}>
        {question.options.map((option) => {
          const checked = chosen.includes(option);
          return (
            <Chip
              key={option}
              type={multi ? 'checkbox' : 'radio'}
              name={question.id}
              label={option}
              checked={checked}
              disabled={multi && full && !checked}
              onToggle={() => {
                if (!multi) return onAnswer(question.id, checked ? '' : option);
                onAnswer(
                  question.id,
                  checked ? chosen.filter((entry) => entry !== option) : [...chosen, option],
                );
              }}
            />
          );
        })}
      </div>
      {question.detail && detailOpen(question, answers) && (
        <div className={styles.detail}>
          <Input
            label={question.detail.label}
            maxLength={2000}
            autoComplete="off"
            value={textOf(answers, detailKey(question.id))}
            onChange={(event) => onAnswer(detailKey(question.id), event.target.value)}
          />
        </div>
      )}
    </fieldset>
  );
}

function Grid({ question, answers, onAnswer }: FieldProps<GridQuestion>) {
  const id = useId();

  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{question.label}</legend>
      <div className={styles.grid}>
        {question.rows.map((row, index) => {
          const key = rowKey(question.id, index);
          const value = textOf(answers, key);
          return (
            <div
              key={row}
              role="radiogroup"
              aria-labelledby={`${id}-${index}`}
              className={styles.gridRow}
            >
              <span id={`${id}-${index}`}>{row}</span>
              <div className={styles.chips}>
                {question.options.map((option) => (
                  <Chip
                    key={option}
                    type="radio"
                    name={key}
                    label={option}
                    checked={value === option}
                    onToggle={() => onAnswer(key, value === option ? '' : option)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

/**
 * A real checkbox or radio under a button-sized label. Clicking a chosen radio
 * clears it — every question with radios here is optional, and a plain radio
 * offers no way back to "no answer".
 */
function Chip({
  type,
  name,
  label,
  checked,
  disabled,
  onToggle,
}: {
  type: 'checkbox' | 'radio';
  name: string;
  label: string;
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
}) {
  return (
    <label className={styles.chip}>
      <input
        type={type}
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={onToggle}
        onClick={type === 'radio' && checked ? onToggle : undefined}
      />
      <span>
        {/* Always there, so a chip keeps its width and its neighbours stay put. */}
        <i className={styles.mark} aria-hidden="true">
          {checked && <Check size={14} strokeWidth={3} />}
        </i>
        {label}
      </span>
    </label>
  );
}
