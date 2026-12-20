# W Dobrej Formie — strona poradni dietetycznej

Nowa strona poradni dietetycznej **W Dobrej Formie** z Węgrowa, zastępująca
dotychczasową witrynę na WordPressie (Hestia + Elementor).

Warstwa wizualna pochodzi z design systemu przygotowanego w Claude Design
(`w-dobrej-formie-design-system/` — katalog tylko do odczytu, źródło tokenów,
komponentów i reguł redakcyjnych). Architektura informacji została zaprojektowana
od nowa; twardym wymogiem było, żeby żadna treść ze starej witryny nie zginęła.

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript strict |
| Stylowanie | CSS Modules + tokeny jako CSS custom properties |
| Ikony | lucide-react |
| Font | Manrope, self-hosted przez `next/font` |
| Treść | typowane moduły TS w `src/content/`, blog i strony prawne w MDX |
| Formularze | Server Action + Resend + Cloudflare Turnstile; pytania ankiety żywieniowej w `src/content/nutrition-form.ts` |
| Testy | Playwright (Chrome + mobilny WebKit) + axe-core |
| Hosting | Vercel |

## Start

```bash
npm install
cp .env.example .env.local   # opcjonalnie — bez tego formularz nie wyśle maila
npm run dev
```

## Skrypty

| Komenda | Opis |
|---|---|
| `npm run dev` | serwer deweloperski |
| `npm run build` | build produkcyjny (56 stron statycznych) |
| `npm start` | serwer produkcyjny |
| `npm run lint` | ESLint + reguły zgodności z design systemem |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test:e2e` | Playwright: smoke, a11y, klawiatura, formularz |
| `npm run migrate:blog` | ponowny import 28 wpisów i stron prawnych ze starego WP |
| `npm run verify:coverage` | audyt kompletności treści względem starej witryny |
| `npm run verify:redirects` | sprawdza, że każdy stary URL rozwiązuje się w jednym skoku |

Skrypty weryfikacyjne wymagają uruchomionego serwera (`npm run build && npm start`)
i odpytują żywe API starej witryny.

## Struktura

```
src/
├── app/                 trasy (App Router), sitemap, robots, Server Action formularza
├── components/ds/       biblioteka design systemu (20 komponentów, .tsx + .module.css)
├── components/sections/ sekcje składane ze stron
├── content/             typowane treści: cennik, zabiegi, zespół, metamorfozy, FAQ
├── lib/                 JSON-LD, walidacja, przekierowania, blog
└── styles/              tokens.css, base.css
content/blog/            28 wpisów w MDX + manifest migracji
content/legal/           regulamin, cookies
scripts/                 migracja i audyty
```

## Zasady, których warto się trzymać

- **Kolor niesie znaczenie.** Zielony = dietetyka, śliwkowy = strefa zabiegowa.
  Żadna powierzchnia nie miesza obu jako wiodących.
- **Tylko tokeny.** Surowe wartości hex i px w `.ts`/`.tsx` są blokowane przez
  ESLint. Wyjątki wymagają komentarza z uzasadnieniem.
- **Ceny mają jedno źródło.** `src/content/pricing.ts` zasila `/cennik`, strony
  zabiegowe i dane strukturalne `Offer`.
- **Ton.** Forma „Ty/Twój", nigdy „Pan/Pani". Bez emoji. CTA zawsze mówi, co się
  wydarzy („Zapisz się na konsultację", nie „Kliknij tutaj").
- **Treści blogowe nie są pisane ręcznie** — pochodzą z migracji. Zmiany rób
  w `content/blog/*.mdx`, nie przez ponowne uruchomienie skryptu (nadpisze je).

## Wdrożenie

Repozytorium jest podłączone do Vercela: każdy push na `main` publikuje stronę
na https://wdobrejformie.net (podgląd: https://wdobrejformie-xi.vercel.app).

- **Zmienne** z `.env.example` ustawia się w projekcie na Vercelu. Po zmianie
  potrzebny jest ponowny deploy. Formularz wymaga też domeny zweryfikowanej
  w Resend (rekordy SPF/DKIM w DNS).
- **DNS** jest w SeoHost. Na Vercela wskazują tylko rekord A domeny głównej
  i CNAME `www`. Rekordów `MX`, `mail`, `smtp`, `pop` i `TXT` nie ruszaj ani nie
  przenoś serwerów nazw — poczta domeny nadal działa na serwerze SeoHost.
- **Stary WordPress** nie jest już dostępny pod domeną, więc `migrate:blog`,
  `verify:coverage` i `verify:redirects` nie pobiorą z niego danych. Ostatni
  pełny przebieg `verify:redirects` (194 adresy, 2026-12-20) był bez błędów.

## Otwarte kwestie

Wymagają decyzji klientki przed uruchomieniem produkcyjnym:

1. **Sklep.** `/e-sklep` prezentuje oba kupony po 270 zł i prowadzi zamówienie
   przez formularz i przelew — dokładnie tak, jak działał stary sklep. Docelowo:
   Stripe Payment Links (rekomendacja) albo WooCommerce na subdomenie.
2. **Oferta on-line.** Treść osieroconej strony `odchudzanie-on-line-old` leży
   w `src/content/online-offer.ts`, ale nie jest publikowana — ceny mogą być
   nieaktualne. Do potwierdzenia i włączenia albo skasowania.
3. **Polityka prywatności.** Klauzula RODO powstała na podstawie realnych danych
   rejestrowych, ale wymaga weryfikacji prawnej — zwłaszcza okresy retencji
   i podstawa przetwarzania danych o zdrowiu.
4. **Kod pocztowy** gabinetu — przyjęto 07-100, do potwierdzenia.
5. **Triaż bloga.** Wszystkie 28 wpisów przeniesiono; 13 pochodzi z lat 2015–2017
   i wyświetla się z etykietą „Archiwalny". Do decyzji, które odświeżyć.

## Czego brakuje w materiałach

Portrety, zdjęcia metamorfoz i filmy z zabiegów są już na stronie. Do potwierdzenia
pozostają zgody pacjentów na publikację zdjęć metamorfoz. Gdy brakuje zdjęcia,
`ImageSlot` renderuje opisany placeholder, nie pustą dziurę.
