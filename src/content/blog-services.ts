import { treatments } from '@/content/treatments';
import type { PostMeta, BlogTopic } from '@/lib/blog';

export interface BlogService {
  href: string;
  title: string;
  text: string;
  cta: string;
  line: 'dietetyka' | 'zabiegi';
}

const consultation: BlogService = {
  href: '/konsultacje',
  title: 'Konsultacja dietetyczna',
  text: 'Wywiad, badanie składu ciała i plan działania dopasowany do wyników badań i zaleceń lekarza. W gabinecie w Węgrowie lub on-line.',
  cta: 'Zobacz, jak wygląda konsultacja',
  line: 'dietetyka',
};

/** The service each topic leads to. */
const byTopic: Record<BlogTopic, BlogService> = {
  zywienie: {
    href: '/analiza-skladu-ciala',
    title: 'Analiza składu ciała',
    text: 'Waga nie mówi, ile masz mięśni, wody i tkanki tłuszczowej. Badanie w gabinecie w Węgrowie pokazuje ponad 30 parametrów.',
    cta: 'Zobacz, co pokazuje badanie',
    line: 'dietetyka',
  },
  odchudzanie: {
    href: '/plany-zywieniowe',
    title: 'Indywidualny jadłospis',
    text: 'Plan na 7 dni z gramaturą, przepisami i listą zakupów, ułożony z produktów, które już jesz i kupisz w każdym sklepie.',
    cta: 'Zobacz, co zawiera jadłospis',
    line: 'dietetyka',
  },
  zdrowie: consultation,
  poradnia: consultation,
  zabiegi: {
    href: '/modelowanie-sylwetki',
    title: 'Modelowanie sylwetki w Węgrowie',
    text: 'Zabiegi na ciało i twarz w strefie zabiegowej poradni. Każdy ma osobną stronę z czasem trwania, zalecaną serią i ceną.',
    cta: 'Zobacz wszystkie zabiegi',
    line: 'zabiegi',
  },
};

/** The treatment a post is about, or else the service for its topic. */
export function serviceForPost(post: PostMeta): BlogService {
  const matching = treatments.filter((treatment) => treatment.relatedPosts.includes(post.slug));
  if (matching.length !== 1) return byTopic[post.topic];

  const [treatment] = matching;
  return {
    href: `/modelowanie-sylwetki/${treatment.slug}`,
    title: `${treatment.name} w Węgrowie`,
    text: `${treatment.tagline} ${treatment.course}`,
    cta: 'Opis zabiegu i ceny',
    line: 'zabiegi',
  };
}
