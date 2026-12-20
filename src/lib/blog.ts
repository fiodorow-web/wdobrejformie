import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import matter from 'gray-matter';

const BLOG_DIR = join(process.cwd(), 'content', 'blog');
const LEGAL_DIR = join(process.cwd(), 'content', 'legal');

/** What a post is about. Decides which posts and which service it points to. */
// The editor's list in keystatic.config.ts repeats these.
export const blogTopics = {
  zywienie: 'Zdrowe żywienie',
  odchudzanie: 'Odchudzanie',
  zdrowie: 'Dieta a zdrowie',
  zabiegi: 'Zabiegi na sylwetkę',
  poradnia: 'Współpraca z poradnią',
} as const;

export type BlogTopic = keyof typeof blogTopics;

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  updated: string;
  excerpt: string;
  /** Shorter title for Google, where the visible one is too long for a result. */
  seoTitle?: string;
  topic: BlogTopic;
  /** First picture in the text, as a site path. */
  image?: string;
  cover?: string;
  /** Path this post lived at on the old WordPress site. */
  legacyUrl: string;
}

export interface Post extends PostMeta {
  content: string;
}

/**
 * Posts last updated before this are flagged in the UI: showing their age is
 * more honest than quietly serving decade-old nutrition advice as current.
 */
const ARCHIVE_BEFORE = '2020-01-01';

export function isArchived(post: PostMeta): boolean {
  return (post.updated || post.date) < ARCHIVE_BEFORE;
}

/**
 * Front-matter dates as 'YYYY-MM-DD'. The blog editor (Keystatic) writes them
 * unquoted, which YAML reads as a Date object rather than a string.
 */
function isoDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return value ? String(value) : '';
}

function isTopic(value: unknown): value is BlogTopic {
  return typeof value === 'string' && value in blogTopics;
}

function parse(slug: string, raw: string): Post {
  const { data, content } = matter(raw);
  return {
    slug,
    title: String(data.title ?? slug),
    date: isoDate(data.date),
    updated: isoDate(data.updated) || isoDate(data.date),
    excerpt: String(data.excerpt ?? ''),
    seoTitle: data.seoTitle ? String(data.seoTitle) : undefined,
    topic: isTopic(data.topic) ? data.topic : 'zywienie',
    image: content.match(/!\[[^\]]*\]\((\/blog\/[^)\s]+)\)/)?.[1],
    cover: data.cover ? String(data.cover) : undefined,
    legacyUrl: String(data.legacyUrl || `/${slug}`),
    content,
  };
}

export async function getAllPosts(): Promise<PostMeta[]> {
  const files = await readdir(BLOG_DIR);
  const posts = await Promise.all(
    files
      .filter((file) => file.endsWith('.mdx'))
      .map(async (file) => {
        const slug = file.replace(/\.mdx$/, '');
        return parse(slug, await readFile(join(BLOG_DIR, file), 'utf8'));
      }),
  );

  // Drop the body — the index only needs metadata, and 28 full articles is a
  // lot of payload to carry through a listing page.
  return posts
    .map((post): PostMeta => {
      const { content, ...meta } = post;
      void content;
      return meta;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Three further posts: the next ones on the same topic, wrapping round, then the
 * next ones overall. Stepping on from the current post spreads the links across
 * the whole blog; taking the newest three every time left most posts with none.
 */
export function relatedPosts(post: PostMeta, all: PostMeta[], count = 3): PostMeta[] {
  const after = (list: PostMeta[]) => {
    const at = list.findIndex((entry) => entry.slug === post.slug);
    return [...list.slice(at + 1), ...list.slice(0, Math.max(at, 0))];
  };
  const sameTopic = after(all.filter((entry) => entry.topic === post.topic));
  const rest = after(all).filter((entry) => entry.topic !== post.topic);
  return [...sameTopic, ...rest].slice(0, count);
}

/**
 * The excerpt as a Google description. Anything over 160 characters is cut after
 * a whole sentence, or failing that a whole word — never mid-word.
 */
export function metaDescription(excerpt: string, limit = 160): string {
  const text = excerpt.replace(/\s+/g, ' ').trim();
  if (text.length <= limit) return text;
  const head = text.slice(0, limit);
  const sentenceEnd = Math.max(head.lastIndexOf('. '), head.lastIndexOf('? '), head.lastIndexOf('! '));
  if (sentenceEnd > limit / 2) return head.slice(0, sentenceEnd + 1);
  return `${text.slice(0, limit - 1).replace(/\s+\S*$/, '')}…`;
}

export async function getPost(slug: string): Promise<Post | null> {
  try {
    return parse(slug, await readFile(join(BLOG_DIR, `${slug}.mdx`), 'utf8'));
  } catch {
    return null;
  }
}

export async function getLegalPage(slug: string): Promise<Post | null> {
  try {
    return parse(slug, await readFile(join(LEGAL_DIR, `${slug}.mdx`), 'utf8'));
  } catch {
    return null;
  }
}

/** Human-readable Polish date, e.g. "17 listopada 2025". */
export function formatDate(iso: string): string {
  if (!iso) return '';
  return new Intl.DateTimeFormat('pl-PL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(iso));
}
