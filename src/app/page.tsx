import Link from 'next/link';
import type { Metadata } from 'next';
import { ClipboardList, Phone, ScanLine, Sparkles, Stethoscope } from 'lucide-react';
import {
  Accordion,
  Badge,
  Button,
  Card,
  CountUp,
  Eyebrow,
  FacebookIcon,
  HeroSlider,
  ImageSlot,
  Reveal,
  Section,
  SplitWords,
  TestimonialCard,
} from '@/components/ds';
import type { HeroSlide } from '@/components/ds';
import { Body, SectionHead, prose } from '@/components/sections/Prose';
import { FacebookFeed } from '@/components/sections/FacebookFeed';
import { GoogleReview } from '@/components/sections/GoogleReview';
import { SIZE_QUARTER, SIZE_HALF } from '@/lib/image-sizes';
import { site } from '@/content/site';
import { serviceSummaries, processSteps } from '@/content/services';
import { treatments } from '@/content/treatments';
import { transformations } from '@/content/transformations';
import { generalFaq } from '@/content/faq';
import { JsonLd } from '@/components/JsonLd';
import { faqJsonLd } from '@/lib/jsonld';
import { team } from '@/content/team';
import styles from '@/components/sections/Home.module.css';

import konsultacja from '@/assets/photos/konsultacja-dietetyczna-wegrow.webp';
import analizator from '@/assets/photos/analizator-skladu-ciala-jawon-ioi.webp';
import planZywieniowy from '@/assets/photos/plan-zywieniowy-wydruk.webp';
// The service cards crop to 4:3, so they only ever get landscape frames — a
// portrait photo loses its subject to the crop.
import lipolaser from '@/assets/photos/lipolaser-plytki-laserowe-na-udach.webp';
/*
 * Hero backgrounds. All three are 3:2, which the slider is built around: it
 * sizes itself to that ratio and shows the frame whole wherever the window
 * allows. Replacing one with a different shape reintroduces the letterbox, so
 * keep new hero photos at 3:2.
 */
import tloSylwetka from '@/assets/photos/modelowanie-sylwetki-efekty-gabinet.webp';
import tloDieta from '@/assets/photos/zdrowa-dieta-jadlospis-warzywa.webp';
import tloStrefa from '@/assets/photos/strefa-zabiegowa-urzadzenie-modelujace.webp';
import gabinet from '@/assets/photos/dietetyk-przy-biurku-w-gabinecie.webp';
import magdalenaPortret from '@/assets/photos/magdalena-skolimowska-poradnia-dietetyczna.webp';

export const metadata: Metadata = {
  title: 'Dietetyk Węgrów — poradnia dietetyczna W Dobrej Formie',
  description:
    'Poradnia dietetyczna w Węgrowie. Konsultacje, indywidualne jadłospisy, analiza składu ciała BIA i strefa zabiegowa modelowania sylwetki. Ponad 10 lat doświadczenia.',
  alternates: { canonical: '/' },
};

const slides: HeroSlide[] = [
  {
    // \u2060 (word joiner) stops a phone from breaking the line after "on-".
    eyebrow: 'Dietetyka · Odchudzanie · Węgrów i on-\u2060line',
    title: 'Specjalizujemy się w odchudzaniu. Zmień nawyki na dobre. Zadbaj o swoje zdrowie.',
    subtitle:
      'Jako jedyni w okolicy zajmujemy się odchudzaniem kompleksowo — konsultacje z dietetykiem, pomiar składu ciała i zabiegi wyszczuplające. Wszystko po to, aby osiągnąć najlepsze efekty i skutecznie zadbać o zdrowie.',
    subtitleShort: 'Kompleksowo: dietetyk, pomiar składu ciała i zabiegi wyszczuplające.',
    ctaLabel: 'Poznaj naszą ofertę',
    ctaHref: '/oferta',
    image: tloSylwetka,
    imageAlt: 'Wysmuklona sylwetka kobiety obok urządzenia do modelowania ciała w jasnym gabinecie',
    // X: she stands in the right third, so a centred phone crop halves her.
    // Y: her head starts 5% down, so the desktop trim comes off the floor.
    focal: '85% 0%',
    accent: 'green',
  },
  {
    eyebrow: 'Konsultacje dietetyczne · Indywidualna dieta · Analiza składu ciała',
    title: 'Skuteczne odchudzanie z dietetykiem',
    subtitle:
      'Konsultacja, analiza składu ciała i indywidualna dieta dopasowana do Ciebie. Pracujemy kompleksowo — od dokładnej analizy i wyznaczenia celu, po praktyczne zalecenia i dietę dostępną wygodnie w aplikacji. Wszystko pod opieką dietetyka z wykształceniem kierunkowym.',
    subtitleShort: 'Analiza składu ciała i dieta dopasowana do Ciebie, wygodnie w aplikacji.',
    ctaLabel: 'Umów się na konsultację',
    ctaHref: '/kontakt',
    image: tloDieta,
    imageAlt:
      'Kobieta komponuje talerz sałatki ze świeżych warzyw, obok jadłospis, awokado i owoce',
    // Same shape of frame as the first slide: subject right, face high. The
    // fruit along the bottom of the counter is what the desktop trim spends.
    focal: '85% 0%',
    accent: 'green',
  },
  {
    eyebrow: 'Zabiegi wyszczuplające · Modelowanie sylwetki',
    title: 'Twoja sylwetka może wyglądać lepiej',
    // No treatment names here: on the home page they mean nothing to someone
    // who has not had one yet, so the copy names the problem instead.
    subtitle:
      'Uporczywa tkanka tłuszczowa, cellulit, nadmiar wody czy brak jędrności skóry? Dobierzemy zabieg odpowiedni do Twoich potrzeb i celu. Umów bezpłatną konsultację i próbny zabieg — sprawdź, co możemy zrobić dla Twojej sylwetki.',
    subtitleShort: 'Umów bezpłatną konsultację i próbny zabieg. Dobierzemy go do Twoich potrzeb.',
    ctaLabel: 'Umów się na zabieg próbny',
    ctaHref: '/kontakt',
    image: tloStrefa,
    imageAlt:
      'Urządzenie do modelowania sylwetki z głowicami zabiegowymi przy leżance w gabinecie',
    // Top-anchored like the others, though for a different reason: this frame
    // has a poster on the wall, and any trim off the top slices the lettering
    // in half, which reads as a mistake. Cutting the base of the device does
    // not. X holds the device in shot on a phone; the bed is background.
    focal: '32% 0%',
    accent: 'plum',
  },
];

const servicePhotos = {
  '/konsultacje': konsultacja,
  '/plany-zywieniowe': planZywieniowy,
  '/analiza-skladu-ciala': analizator,
  '/modelowanie-sylwetki': lipolaser,
} as const;

/**
 * Alt text for the service cards. The card's visible heading already says the
 * service name, so the photo describes what is actually in frame instead of
 * repeating it — a screen reader would otherwise hear the title twice.
 */
const servicePhotoAlts = {
  '/konsultacje': 'Konsultacja dietetyczna w gabinecie w Węgrowie',
  '/plany-zywieniowe': 'Wydrukowane plany żywieniowe poradni W Dobrej Formie na biurku w gabinecie',
  '/analiza-skladu-ciala': 'Analizator składu ciała Jawon Medical ioi',
  '/modelowanie-sylwetki': 'Płytki lipolasera przymocowane do ud podczas zabiegu',
} as const;

const serviceIcons = {
  stethoscope: Stethoscope,
  'clipboard-list': ClipboardList,
  'scan-line': ScanLine,
  sparkles: Sparkles,
} as const;

const stats = [
  { value: '13', label: 'lat doświadczenia i 100% indywidualnego podejścia do każdego pacjenta' },
  { value: '30+', label: 'parametrów w badaniu składu ciała' },
  { value: '1000+', label: 'konsultacji dietetycznych' },
  { value: '2', label: 'obszary: dietetyka i modelowanie sylwetki' },
];

/** Two headline stories for the home page; the rest live on /metamorfozy. */
const featuredStories = transformations.filter((story) => ['pawel', 'hanna'].includes(story.slug));

export default function HomePage() {
  const magdalena = team[0];

  return (
    <>
      {/*
        The page's single H1. The hero's rotating titles are H2s — three slides
        cannot each claim to be the page heading — so the real one is stated
        here for screen readers and search engines.
      */}
      <h1 className="visually-hidden">
        W Dobrej Formie — poradnia dietetyczna i strefa zabiegowa w Węgrowie
      </h1>

      <HeroSlider slides={slides} />

      <Section tone="surface">
        <div className={prose.split}>
          <Reveal variant="left">
            <Eyebrow>Poznaj poradnię</Eyebrow>
            <h2 className={prose.h2}>
              <SplitWords>Dieta ma się dopasować do Ciebie, a nie odwrotnie</SplitWords>
            </h2>
            <Body
              paragraphs={[
                'W Dobrej Formie to poradnia dietetyczna w Węgrowie, którą od ponad dziesięciu lat prowadzi mgr inż. Magdalena Skolimowska. Przyjmujemy stacjonarnie i on-line.',
                'Zaczynamy od badania składu ciała i szczerej rozmowy o tym, jak wygląda Twój dzień — ile masz czasu na gotowanie, gdzie jesz obiad, czego nie zniesiesz na talerzu. Dopiero z tego powstaje jadłospis.',
              ]}
            />
            {/*
              No per-stat Reveal here: this block already sits inside the
              column's own reveal, and nesting them makes the two transforms
              compose into a diagonal drift.
            */}
            <div className={styles.stats}>
              {stats.map((stat) => (
                <div key={stat.label} className={styles.stat}>
                  <span className={styles.statValue}>
                    <CountUp value={stat.value} />
                  </span>
                  <span className={styles.statLabel}>{stat.label}</span>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal variant="right" delay={80}>
            <ImageSlot
              label="Mgr inż. Magdalena Skolimowska w gabinecie poradni dietetycznej W Dobrej Formie w Węgrowie"
              src={gabinet}
              ratio="4/3"
            />
          </Reveal>
        </div>
      </Section>

      <Section tone="alt" aria-labelledby="uslugi">
        <SectionHead
          eyebrow="Oferta"
          title="Cztery drogi do formy"
          lead="Dietetyka i strefa zabiegowa działają osobno albo razem — podczas konsultacji podpowiemy, od czego zacząć."
          headingId="uslugi"
        />
        <div className={prose.grid4}>
          {serviceSummaries.map((service, index) => {
            const Icon = serviceIcons[service.icon];
            const photo = servicePhotos[service.href as keyof typeof servicePhotos];
            const photoAlt = servicePhotoAlts[service.href as keyof typeof servicePhotoAlts];
            const isPlum = service.line === 'zabiegi';

            return (
              <Reveal key={service.href} variant="card" delay={index * 60}>
                <Link href={service.href} className={`${styles.serviceCard} zoom-frame`}>
                  <ImageSlot
                    label={photoAlt ?? service.title}
                    src={photo}
                    ratio="4/3"
                    sizes={SIZE_QUARTER}
                  />
                  <div className={styles.serviceBody}>
                    <Icon size={22} strokeWidth={1.5} aria-hidden="true" color={isPlum ? 'var(--color-accent-2)' : 'var(--color-cta)'} />
                    <h3 className={styles.serviceTitle}>{service.title}</h3>
                    <p className={styles.serviceText}>{service.description}</p>
                    <span className={`${styles.servicePrice} ${isPlum ? styles.servicePricePlum : ''}`}>
                      {service.priceFrom}
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </Section>

      <Section tone="surface" aria-labelledby="wspolpraca">
        <SectionHead
          eyebrow="Jak pracujemy"
          title="Współpraca krok po kroku"
          lead="Od pierwszego badania do stabilizacji wagi. Bez niespodzianek i bez zobowiązań na starcie."
          headingId="wspolpraca"
        />
        <ol className={styles.steps}>
          {processSteps.map((step, index) => (
            <li key={step.title} className={styles.step}>
              <Reveal delay={index * 90}>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepText}>{step.description}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="dark" aria-labelledby="zabiegi">
        <SectionHead
          eyebrow="Strefa zabiegowa"
          eyebrowTone="plum-light"
          title="Tam, gdzie dieta potrzebuje wsparcia"
          lead="Zabiegi i masaże wykonuje mgr Katarzyna Tyszko — magister fizjoterapii. Wykształcenie kierunkowe, znajomość anatomii i fizjologii człowieka oraz indywidualne podejście pozwalają zadbać o profesjonalizm, bezpieczeństwo i komfort podczas każdej wizyty."
          onDark
          headingId="zabiegi"
        />
        <div className={styles.treatmentGrid}>
          {treatments.slice(0, 4).map((treatment, index) => (
            <Reveal key={treatment.slug} variant="card" delay={index * 70}>
              <Link
                href={`/modelowanie-sylwetki/${treatment.slug}`}
                className={styles.treatmentCard}
              >
                <span className={styles.treatmentName}>{treatment.name}</span>
                <span className={styles.treatmentTagline}>{treatment.tagline}</span>
                <span className={styles.treatmentPrice}>
                  {treatment.priceText ? `Cena ${treatment.priceText}` : `od ${treatment.priceFrom} zł`}
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
        <Reveal delay={160}>
          <div className={prose.actions}>
            <Button href="/modelowanie-sylwetki" variant="plum">
              Wszystkie zabiegi
            </Button>
            <Button href="/cennik#modelowanie-sylwetki" variant="secondary" onDark>
              Cennik zabiegów
            </Button>
          </div>
        </Reveal>
      </Section>

      {/* Current promotions are announced on Facebook (client's request, 2026-11). */}
      <Section tone="surface" aria-labelledby="facebook">
        <div className={prose.split}>
          <Reveal variant="left">
            <SectionHead
              eyebrow="Promocje"
              title="Aktualne promocje znajdziesz na naszym Facebooku"
              lead="Na bieżąco publikujemy tam promocje na zabiegi i konsultacje, metamorfozy naszych Pacjentów i porady."
              headingId="facebook"
            />
            <div className={prose.actions}>
              <Button href={site.social.facebook} variant="secondary">
                <FacebookIcon />
                Przejdź na nasz Facebook
                <span className="visually-hidden"> (otwiera się w nowej karcie)</span>
              </Button>
            </div>
          </Reveal>
          <Reveal variant="right" delay={80}>
            <FacebookFeed pageUrl={site.social.facebook} />
          </Reveal>
        </div>
      </Section>

      <Section tone="alt" aria-labelledby="dietetyk">
        <div className={prose.split}>
          <Reveal variant="left">
            <ImageSlot
              label="Mgr inż. Magdalena Skolimowska — dietetyk prowadzący poradnię W Dobrej Formie w Węgrowie"
              src={magdalenaPortret}
              ratio="3/4"
              sizes={SIZE_HALF}
            />
          </Reveal>
          <Reveal variant="right" delay={80}>
            <Eyebrow>Poznajmy się</Eyebrow>
            <h2 className={prose.h2} id="dietetyk">
              <SplitWords>{magdalena.name}</SplitWords>
            </h2>
            <Body paragraphs={magdalena.intro} />
            <div className={prose.actions} style={{ marginTop: 'var(--space-6)' }}>
              {magdalena.badges.map((badge) => (
                <Badge key={badge} tone="outline">
                  {badge}
                </Badge>
              ))}
            </div>
            <div className={prose.actions}>
              <Button href="/poznajmy-sie" variant="secondary">
                Poznaj zespół
              </Button>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section tone="surface" aria-labelledby="metamorfozy">
        <SectionHead
          eyebrow="Metamorfozy"
          title="Efekty naszych Pacjentów"
          lead="Dwadzieścia metamorfoz — zdjęcia przed i po oraz wyniki pomiarów."
          headingId="metamorfozy"
        />
        <div className={prose.grid2}>
          {featuredStories.map((story, index) => (
            <Reveal key={story.slug} variant="zoom" delay={index * 90}>
            <TestimonialCard
              name={story.name}
              stat={story.duration ? `${story.headline} w ${story.duration}` : story.headline}
              quote={story.teaser ?? story.description[0]}
              quoted={false}
            />
            </Reveal>
          ))}
        </div>
        <Reveal delay={160}>
          <div className={prose.actions}>
            <Button href="/metamorfozy" variant="secondary">
              Zobacz wszystkie metamorfozy
            </Button>
          </div>
        </Reveal>
        {/* After other patients' results: the visitor's turn to leave one (client's request, 2026-11). */}
        <Reveal variant="zoom">
          <GoogleReview />
        </Reveal>
      </Section>

      <Section tone="alt" aria-labelledby="faq">
        <SectionHead eyebrow="Pytania" title="Zanim się umówisz" headingId="faq" />
        <Reveal>
          <Accordion items={generalFaq} />
        </Reveal>
      </Section>

      <Section tone="surface">
        <Reveal variant="zoom">
          <Card variant="dark" className={styles.ctaCard}>
            <h2 className={styles.ctaTitle}>Pierwszy krok to badanie składu ciała</h2>
            <p className={styles.ctaText}>
              Kosztuje 50 zł i trwa kilkanaście minut. Poznasz skład swojego ciała — zawartość
              tkanki tłuszczowej, masy mięśniowej i poziom nawodnienia organizmu. To dobry punkt
              wyjścia do świadomej pracy nad zdrowiem.
            </p>
            <div className={styles.ctaActions}>
              <Button href="/kontakt" size="lg">
                Zapisz się na konsultację
              </Button>
              <a className={styles.phone} href={`tel:${site.phoneHref}`}>
                <Phone size={18} strokeWidth={1.5} aria-hidden="true" />
                {site.phone}
              </a>
            </div>
          </Card>
        </Reveal>
      </Section>

      <JsonLd data={faqJsonLd(generalFaq)} />
    </>
  );
}
