import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Badge, Button, Card, Reveal, Section } from '@/components/ds';
import { Markdown } from '@/components/sections/Markdown';
import { SectionHead, prose } from '@/components/sections/Prose';
import { getAllPosts, getPost, isArchived, metaDescription, relatedPosts, type BlogTopic } from '@/lib/blog';
import { serviceForPost } from '@/content/blog-services';
import { JsonLd } from '@/components/JsonLd';
import { articleJsonLd, breadcrumbJsonLd } from '@/lib/jsonld';
import { site } from '@/content/site';
import styles from '../Blog.module.css';
import homeStyles from '@/components/sections/Home.module.css';

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

/**
 * The site's share images, named here because a page's own `openGraph` replaces
 * the one the opengraph-image files fill in. The posts' own pictures are 300px
 * wide, too small for a link preview.
 */
function shareImage(topic: BlogTopic) {
  const size = { width: 1200, height: 630 };
  return topic === 'zabiegi'
    ? {
        url: '/modelowanie-sylwetki/opengraph-image.jpg',
        alt: 'Urządzenie i leżanka w strefie zabiegowej poradni W Dobrej Formie w Węgrowie',
        ...size,
      }
    : {
        url: '/opengraph-image.jpg',
        alt: 'Mgr inż. Magdalena Skolimowska w gabinecie poradni dietetycznej W Dobrej Formie w Węgrowie',
        ...size,
      };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};

  return {
    title: post.seoTitle ?? post.title,
    description: metaDescription(post.excerpt),
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      locale: site.locale,
      siteName: site.name,
      url: `/blog/${post.slug}`,
      title: post.title,
      publishedTime: post.date,
      modifiedTime: post.updated,
      images: [shareImage(post.topic)],
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const all = await getAllPosts();
  const related = relatedPosts(post, all);
  const service = serviceForPost(post);
  const archived = isArchived(post);

  return (
    <>
      <header className={`container ${styles.postHeader}`}>
        <Link href="/blog" className={styles.backLink}>
          <ArrowLeft size={16} aria-hidden="true" />
          Wróć do bloga
        </Link>
        {/* No publication dates on the blog (client's request, 2026-11); search engines still get them from the metadata. */}
        {archived && (
          <div className={styles.postMeta} style={{ marginTop: 'var(--space-5)' }}>
            <Badge tone="outline">Archiwalny</Badge>
          </div>
        )}
        <h1 className={styles.postTitle}>{post.title}</h1>
      </header>

      <Section tone="surface" tight>
        {archived && (
          <p className={styles.archiveNotice}>
            Ten artykuł nie był aktualizowany od dłuższego czasu. Zalecenia żywieniowe się zmieniają — jeśli chcesz mieć pewność, że informacje są
            aktualne w Twoim przypadku, umów się na konsultację.
          </p>
        )}

        <Reveal>
          <Markdown source={post.content} />
        </Reveal>

        <aside
          className={`${styles.service} ${service.line === 'zabiegi' ? styles.servicePlum : ''}`}
          aria-labelledby="usluga"
        >
          <h2 id="usluga" className={styles.title}>
            {service.title}
          </h2>
          <p className={styles.serviceText}>{service.text}</p>
          <Link href={service.href} className={styles.serviceLink}>
            {service.cta}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </aside>
      </Section>

      <Section tone="alt" aria-labelledby="powiazane">
        <SectionHead eyebrow="Czytaj dalej" title="Inne artykuły" headingId="powiazane" />
        <div className={styles.related}>
          {related.map((entry) => (
            <Link key={entry.slug} href={`/blog/${entry.slug}`} className={styles.card}>
              <h3 className={styles.title}>{entry.title}</h3>
              <span className={styles.more}>Czytaj dalej</span>
            </Link>
          ))}
        </div>
      </Section>

      <Section tone="surface">
        <Reveal variant="zoom">
          <Card variant="dark" className={homeStyles.ctaCard}>
            <h2 className={homeStyles.ctaTitle}>Chcesz zastosować to u siebie?</h2>
            <p className={homeStyles.ctaText}>
              Ogólne zasady to jedno, Twój organizm to drugie. Zacznij od badania składu ciała i
              konsultacji — dopasujemy zalecenia do Ciebie.
            </p>
            <div className={prose.actions}>
              <Button href="/kontakt" size="lg">
                Zapisz się na konsultację
              </Button>
            </div>
          </Card>
        </Reveal>
      </Section>

      <JsonLd data={articleJsonLd(post)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Strona główna', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />
    </>
  );
}
