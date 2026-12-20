import type { Metadata } from 'next';
import { Button, Card, Section } from '@/components/ds';
import { NutritionForm } from '@/components/sections/NutritionForm';
import { PageHeader, prose } from '@/components/sections/Prose';
import { site } from '@/content/site';
import styles from './NutritionFormPage.module.css';

export const metadata: Metadata = {
  title: 'Formularz żywieniowy Pacjenta',
  description:
    'Formularz żywieniowy do wypełnienia przed konsultacją wstępną w poradni dietetycznej W Dobrej Formie — online albo w wersji do druku.',
  alternates: { canonical: '/formularz-zywieniowy' },
};

export default function NutritionFormPage() {
  return (
    <>
      <PageHeader
        eyebrow="Przed wizytą"
        title="Formularz żywieniowy"
        lead="Wypełnij go przed konsultacją wstępną — dzięki temu wykorzystamy całe spotkanie na rozmowę, a nie na uzupełnianie danych. Większość odpowiedzi wystarczy zaznaczyć."
      />

      <Section tone="surface" tight>
        <NutritionForm />
      </Section>

      <Section tone="alt" tight>
        <div className={prose.grid2}>
          <Card>
            <h2 className={styles.cardTitle}>Wolisz wypełnić na papierze?</h2>
            <p className={styles.cardText}>
              Pobierz formularz, wydrukuj go i uzupełnij. Przynieś go na wizytę albo wyślij na{' '}
              <a href={`mailto:${site.email}`}>{site.email}</a>.
            </p>
            <Button href={site.nutritionForm.pdf} variant="secondary">
              Pobierz do druku (PDF)
              <span className="visually-hidden"> (otwiera się w nowej karcie)</span>
            </Button>
          </Card>
          <Card>
            <h2 className={styles.cardTitle}>Masz pytanie do formularza?</h2>
            <p className={styles.cardText}>
              Jeśli nie wiesz, co wpisać, zostaw pytanie puste — uzupełnimy je razem na wizycie.
              Możesz też zadzwonić: {site.openingHours.label.toLowerCase()}.
            </p>
            <Button href={`tel:${site.phoneHref}`} variant="secondary">
              Zadzwoń: {site.phone}
            </Button>
          </Card>
        </div>
      </Section>
    </>
  );
}
