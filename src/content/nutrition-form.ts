/**
 * The nutrition questionnaire patients fill in before the first visit.
 *
 * Carried over question by question from the poradnia's Google Form (read
 * 2026-12-20), reworded from "Pan/i" to the site's "Ty". This one definition
 * drives the form on the page, the validation on both sides and the e-mail the
 * poradnia receives, so a question is added or changed only here.
 */

interface QuestionBase {
  /** Key of the answer. Changing it only orphans drafts in open browser tabs. */
  id: string;
  label: string;
  /** Shorter wording for the e-mail, where the question is a row label. */
  short?: string;
  hint?: string;
  required?: boolean;
}

export interface TextQuestion extends QuestionBase {
  kind: 'text';
  /** Shown after the value in the e-mail, e.g. "kg". */
  unit?: string;
  input?: 'decimal' | 'tel';
  autoComplete?: string;
}

export interface LongQuestion extends QuestionBase {
  kind: 'long';
}

export interface TimeQuestion extends QuestionBase {
  kind: 'time';
}

export interface BirthDateQuestion extends QuestionBase {
  kind: 'birthdate';
}

export interface ChoiceQuestion extends QuestionBase {
  /** single = one answer, multi = any number (or up to `max`). */
  kind: 'single' | 'multi';
  options: readonly string[];
  max?: number;
  /** Text field that opens when the given option is chosen. */
  detail?: { when: string; label: string };
}

export interface GridQuestion extends QuestionBase {
  /** The same short choice repeated for every row. */
  kind: 'grid';
  rows: readonly string[];
  options: readonly string[];
}

export type Question =
  | TextQuestion
  | LongQuestion
  | TimeQuestion
  | BirthDateQuestion
  | ChoiceQuestion
  | GridQuestion;

export interface FormStep {
  id: string;
  title: string;
  /** Heading in the e-mail, where the title would address the wrong person. */
  short?: string;
  lead?: string;
  questions: readonly Question[];
}

const OTHER = 'Inne';
const otherDetail = { when: OTHER, label: 'Napisz jakie' } as const;

export const nutritionSteps: readonly FormStep[] = [
  {
    id: 'o-tobie',
    title: 'O Tobie',
    short: 'Dane podstawowe',
    lead: 'Pola oznaczone * są wymagane. Pozostałe pytania w formularzu możesz pominąć — wrócimy do nich na wizycie.',
    questions: [
      { id: 'name', kind: 'text', label: 'Imię i nazwisko', required: true, autoComplete: 'name' },
      {
        id: 'phone',
        kind: 'text',
        label: 'Numer telefonu',
        required: true,
        input: 'tel',
        autoComplete: 'tel',
      },
      {
        id: 'weight',
        kind: 'text',
        label: 'Aktualna waga (kg)',
        short: 'Waga',
        unit: 'kg',
        required: true,
        input: 'decimal',
      },
      {
        id: 'height',
        kind: 'text',
        label: 'Wzrost (cm)',
        short: 'Wzrost',
        unit: 'cm',
        required: true,
        input: 'decimal',
      },
      { id: 'birthDate', kind: 'birthdate', label: 'Data urodzenia', required: true },
      {
        id: 'work',
        kind: 'multi',
        label: 'Jaką masz pracę?',
        short: 'Rodzaj pracy',
        options: ['Siedząca / bierna', 'Stojąca / aktywna', 'Praca zmianowa', OTHER],
        detail: otherDetail,
      },
      { id: 'wakeUp', kind: 'time', label: 'O której zazwyczaj wstajesz?', short: 'Pobudka' },
      {
        id: 'bedtime',
        kind: 'time',
        label: 'O której zazwyczaj kładziesz się spać?',
        short: 'Pora snu',
      },
      {
        id: 'shops',
        kind: 'multi',
        label: 'W jakich sklepach robisz zakupy?',
        short: 'Sklepy',
        options: ['Topaz', 'Biedronka', 'Lidl', 'Dino', 'Inne / osiedlowe sklepy'],
      },
    ],
  },
  {
    id: 'cel',
    title: 'Cel i zdrowie',
    lead: 'Czego oczekujesz od diety i o czym powinniśmy wiedzieć, zanim ją ułożymy.',
    questions: [
      {
        id: 'goal',
        kind: 'multi',
        label: 'Jaki jest cel diety?',
        short: 'Cel diety',
        hint: 'Wybierz najwyżej 2.',
        max: 2,
        options: [
          'Redukcja masy ciała',
          'Zmiana nawyków żywieniowych',
          'Wspomaganie treningu',
          'Dieta w schorzeniach',
        ],
      },
      {
        id: 'conditions',
        kind: 'multi',
        label: 'Czy dotyczy Cię coś z tej listy?',
        short: 'Schorzenia i dolegliwości',
        options: [
          'Nadciśnienie',
          'Cholesterol',
          'Podwyższony poziom cukru',
          'Cukrzyca typu II',
          'Insulinooporność',
          'Niedoczynność tarczycy',
          'Nadczynność tarczycy',
          'Hashimoto',
          'PCOS',
          'Choroby układu krążenia',
          'Dna moczanowa',
          'Kamica',
          'IBS',
          'Bóle brzucha',
          'Zaparcia',
          'Wzdęcia',
          'Alergie pokarmowe',
          'Antykoncepcja hormonalna',
        ],
      },
      {
        id: 'conditionsNotes',
        kind: 'long',
        label: 'Inne schorzenia lub szczegóły',
        short: 'Schorzenia — opis',
        hint: 'Na przykład na co masz alergię albo od kiedy się leczysz.',
      },
      {
        id: 'supplements',
        kind: 'single',
        label: 'Czy przyjmujesz leki lub suplementy (witaminy)?',
        short: 'Leki i suplementy',
        options: ['Nie', 'Tak'],
        detail: { when: 'Tak', label: 'Napisz jakie' },
      },
      {
        id: 'previousDiet',
        kind: 'single',
        label: 'Czy byłeś/aś już kiedyś na diecie?',
        short: 'Wcześniejsza dieta',
        options: ['Tak', 'Nie'],
      },
    ],
  },
  {
    id: 'posilki',
    title: 'Twoje posiłki',
    short: 'Posiłki',
    lead: 'Opisz zwykły dzień, a nie idealny. Wystarczą składniki, na przykład „2 kromki chleba, szynka, pomidor, kawa z mlekiem”.',
    questions: [
      {
        id: 'mealPlace',
        kind: 'grid',
        label: 'Gdzie zazwyczaj jesz?',
        short: 'Miejsce posiłku',
        rows: ['Śniadanie', 'II śniadanie', 'Obiad', 'Podwieczorek', 'Kolacja'],
        options: ['W domu', 'Poza domem'],
      },
      { id: 'breakfast', kind: 'long', label: 'Na śniadanie zazwyczaj jem', short: 'Śniadanie' },
      {
        id: 'secondBreakfast',
        kind: 'long',
        label: 'Na II śniadanie zazwyczaj jem',
        short: 'II śniadanie',
      },
      { id: 'lunch', kind: 'long', label: 'Na obiad zazwyczaj jem', short: 'Obiad' },
      {
        id: 'afternoonSnack',
        kind: 'long',
        label: 'Na podwieczorek zazwyczaj jem',
        short: 'Podwieczorek',
      },
      { id: 'dinner', kind: 'long', label: 'Na kolację zazwyczaj jem', short: 'Kolacja' },
      {
        id: 'cooking',
        kind: 'multi',
        label: 'Jak wygląda u Ciebie obiad?',
        short: 'Gotowanie obiadu',
        options: [
          'Codziennie gotuję inny',
          'Gotuję 1 na 2 dni',
          'Kupuję, zamawiam lub jem na stołówce',
          'Posiłki przygotowuje mi inna osoba',
          'Nie jem obiadu',
        ],
      },
      {
        id: 'eatingOut',
        kind: 'single',
        label: 'Jak często jesz na mieście?',
        short: 'Jedzenie na mieście',
        options: ['Codziennie', '2–3 razy w tygodniu', '1 raz na 2–3 tygodnie', 'Nigdy'],
      },
    ],
  },
  {
    id: 'nawyki',
    title: 'Nawyki',
    lead: 'Nie idealizuj odpowiedzi — im są prawdziwsze, tym lepiej dopasujemy dietę.',
    questions: [
      {
        id: 'mealsPerDay',
        kind: 'single',
        label: 'Ile posiłków dziennie jesz?',
        short: 'Posiłki dziennie',
        options: ['1', '2', '3', '4', '5 i więcej'],
      },
      {
        id: 'mealRhythm',
        kind: 'multi',
        label: 'Kiedy jesz?',
        short: 'Pory posiłków',
        options: ['Regularnie', 'Gdy poczuję głód', 'Gdy sobie przypomnę', OTHER],
        detail: otherDetail,
      },
      {
        id: 'dailyBreakfast',
        kind: 'single',
        label: 'Czy codziennie jesz śniadanie?',
        short: 'Codzienne śniadanie',
        options: ['Tak', 'Nie', 'Czasami nie jem'],
      },
      {
        id: 'mealGaps',
        kind: 'single',
        label: 'Jak długie masz przerwy między posiłkami?',
        short: 'Przerwy między posiłkami',
        options: ['Krótsze niż 3 h', '3–4 h', '4–8 h', 'Powyżej 8 h'],
      },
      {
        id: 'lastMeal',
        kind: 'single',
        label: 'Ile czasu mija od ostatniego posiłku do snu?',
        short: 'Ostatni posiłek przed snem',
        options: ['Co najmniej 3 h', 'Od 1 do 3 h', 'Mniej niż 1 h', 'Nie jadam kolacji'],
      },
      {
        id: 'snacking',
        kind: 'single',
        label: 'Czy podjadasz między posiłkami?',
        short: 'Podjadanie',
        options: ['Często', 'Dość często', 'Sporadycznie', 'Wcale'],
      },
      {
        id: 'snacks',
        kind: 'multi',
        label: 'Po co najczęściej sięgasz między posiłkami?',
        short: 'Przekąski',
        options: ['Słodycze', 'Słone przekąski', 'Owoce', 'Kanapki', 'Napoje', OTHER],
        detail: otherDetail,
      },
      {
        id: 'sweets',
        kind: 'single',
        label: 'Jak często jesz słodycze i cukier?',
        short: 'Słodycze i cukier',
        options: ['Codziennie', 'Kilka razy w tygodniu', 'Sporadycznie', 'Wcale'],
      },
      {
        id: 'tvHabits',
        kind: 'multi',
        label: 'Co lubisz robić, siedząc przed telewizorem?',
        short: 'Przed telewizorem',
        options: [
          'Zjeść kolację',
          'Zjeść coś słodkiego',
          'Przegryźć coś (orzeszki, chipsy)',
          'Wypić drinka, wino lub piwo',
          OTHER,
        ],
        detail: otherDetail,
      },
    ],
  },
  {
    id: 'produkty',
    title: 'Co jesz',
    short: 'Produkty',
    lead: 'Dzięki temu ułożymy dietę z produktów, które znasz i lubisz.',
    questions: [
      {
        id: 'bread',
        kind: 'multi',
        label: 'Jakie pieczywo jesz?',
        short: 'Pieczywo',
        options: [
          'Tylko jasne',
          'Tylko ciemne',
          'Jasne i ciemne',
          'Chleb chrupki i wafle ryżowe',
          'Nie jem pieczywa / ograniczam',
        ],
      },
      {
        id: 'spread',
        kind: 'multi',
        label: 'Czym smarujesz pieczywo?',
        short: 'Do smarowania',
        options: [
          'Tylko masłem',
          'Tylko margaryną',
          'Czasem masłem, czasem margaryną',
          'Czymś innym (serek, awokado itp.)',
          'Niczym',
        ],
      },
      {
        id: 'coldCuts',
        kind: 'single',
        label: 'Jak często jesz wędliny?',
        short: 'Wędliny',
        options: [
          'Codziennie',
          '4–5 razy w tygodniu',
          '2–3 razy w tygodniu',
          '1 raz w tygodniu',
          'Wcale',
        ],
      },
      {
        id: 'meatFrequency',
        kind: 'single',
        label: 'Jak często jesz mięso na obiad?',
        short: 'Mięso na obiad',
        options: [
          'Codziennie',
          '4–5 razy w tygodniu',
          '2–3 razy w tygodniu',
          '1 raz w tygodniu',
          'Wcale',
        ],
      },
      {
        id: 'meatTypes',
        kind: 'multi',
        label: 'Jakie mięso wolisz na obiad?',
        short: 'Rodzaj mięsa',
        options: ['Wieprzowina', 'Wołowina', 'Cielęcina', 'Drób', 'Ryby', 'Podroby'],
      },
      {
        id: 'fish',
        kind: 'multi',
        label: 'Jakie ryby lubisz?',
        short: 'Ryby',
        options: [
          'Filety smażone / pieczone',
          'Łosoś wędzony',
          'Makrela wędzona',
          'Tuńczyk',
          'Śledzie',
        ],
      },
      {
        id: 'eggs',
        kind: 'single',
        label: 'Jak często jesz jajka?',
        short: 'Jajka',
        options: ['Codziennie', '2–3 razy w tygodniu', '1 raz w tygodniu', 'Rzadziej'],
      },
      {
        id: 'milk',
        kind: 'multi',
        label: 'Jakie mleko pijesz?',
        short: 'Mleko',
        options: ['Nie piję mleka', '0%', '0,5%', '1,5%', '2%', '3,2% i więcej'],
      },
      {
        id: 'dairy',
        kind: 'multi',
        label: 'Jaki nabiał lubisz?',
        short: 'Nabiał',
        options: [
          'Jogurty',
          'Kefiry',
          'Maślanki',
          'Twarogi',
          'Serek wiejski',
          'Sery żółte',
          'Sery topione',
          'Sery pleśniowe (camembert, brie)',
          'Mozzarella',
          'Feta',
          'Mleko i produkty bez laktozy',
          'Nie jem nabiału',
        ],
      },
      {
        id: 'nuts',
        kind: 'single',
        label: 'Czy lubisz suszone owoce, orzechy i nasiona?',
        short: 'Suszone owoce, orzechy, nasiona',
        options: ['Tak', 'Nie'],
      },
      {
        id: 'frying',
        kind: 'multi',
        label: 'Na czym smażysz?',
        short: 'Tłuszcz do smażenia',
        options: [
          'Masło / masło klarowane',
          'Olej rzepakowy',
          'Olej kokosowy',
          'Oliwa z oliwek',
          'Smalec',
          'Nie używam tłuszczu',
        ],
      },
      {
        id: 'salt',
        kind: 'single',
        label: 'Czy dosalasz potrawy na talerzu?',
        short: 'Dosalanie',
        options: ['Tak, zawsze', 'Czasami', 'Tylko wybrane potrawy', 'Nigdy'],
      },
      {
        id: 'equipment',
        kind: 'multi',
        label: 'Jaki sprzęt masz w kuchni?',
        short: 'Sprzęt kuchenny',
        options: [
          'Piekarnik',
          'Mikrofalówka',
          'Blender',
          'Parowar',
          'Grill',
          'Sokowirówka / wyciskarka',
          'Thermomix',
        ],
      },
    ],
  },
  {
    id: 'napoje',
    title: 'Napoje i używki',
    questions: [
      {
        id: 'water',
        kind: 'single',
        label: 'Ile czystej wody pijesz dziennie?',
        short: 'Woda dziennie',
        options: ['Nie piję czystej wody', 'Do 1 litra', '1,5–2 litry', 'Więcej niż 2 litry'],
      },
      {
        id: 'drinks',
        kind: 'multi',
        label: 'Co jeszcze pijesz?',
        short: 'Inne napoje',
        options: ['Kawa', 'Herbata', 'Soki', 'Napoje gazowane'],
      },
      {
        id: 'coffeeExtras',
        kind: 'multi',
        label: 'Co dodajesz do kawy lub herbaty?',
        short: 'Dodatki do kawy / herbaty',
        options: ['Cukier', 'Miód', 'Mleko', 'Śmietanka'],
      },
      {
        id: 'alcohol',
        kind: 'multi',
        label: 'Jaki alkohol pijesz najczęściej?',
        short: 'Alkohol',
        options: ['Nie piję alkoholu', 'Piwo', 'Wino', 'Wódka', 'Drinki', OTHER],
        detail: otherDetail,
      },
      {
        id: 'smoking',
        kind: 'single',
        label: 'Czy palisz papierosy?',
        short: 'Papierosy',
        options: ['Tak, nałogowo', 'Tak, od czasu do czasu', 'Rzuciłem/am palenie', 'Nigdy nie paliłem/am'],
      },
    ],
  },
  {
    id: 'aktywnosc',
    title: 'Ruch i upodobania',
    lead: 'Ostatni krok. Potem wystarczy wysłać formularz.',
    questions: [
      {
        id: 'activityLevel',
        kind: 'single',
        label: 'Jak oceniasz swoją aktywność fizyczną?',
        short: 'Poziom aktywności',
        options: ['Duża', 'Umiarkowana', 'Raczej słaba'],
      },
      {
        id: 'sports',
        kind: 'multi',
        label: 'Jak się ruszasz?',
        short: 'Rodzaj aktywności',
        options: [
          'Spacer',
          'Nordic walking',
          'Jazda na rowerze',
          'Bieganie',
          'Siłownia',
          'Fitness',
          'Ćwiczenia w domu',
          'Pływanie',
          'Taniec',
          OTHER,
        ],
        detail: otherDetail,
      },
      {
        id: 'favourites',
        kind: 'long',
        label: 'Ulubione produkty i potrawy',
        short: 'Lubi',
        hint: 'Wymień to, co możesz jeść najczęściej.',
      },
      { id: 'dislikes', kind: 'long', label: 'Czego nie lubisz?', short: 'Nie lubi' },
    ],
  },
];
