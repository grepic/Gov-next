import { plainText, lastSegment } from '../html';
import { ALERT_SECTION, sectionByType } from '../sections';
import type { Alert, Item, ListOptions, SearchHit, Section, Source } from '../types';
import { activeAlerts, arrange, flagValue, getJson, otherLang, postJson, type FetchFn, type SourceOptions } from './common';

interface WpPost {
  id: number;
  slug: string;
  date: string;
  title?: { rendered?: string };
  excerpt?: { rendered?: string };
  content?: { rendered?: string };
  meta?: Record<string, unknown>;
  _embedded?: { 'wp:term'?: Array<Array<{ name?: string; taxonomy?: string }>> };
}

interface WpSearch {
  results?: Array<{ id: number; title: string; url: string; type: string; excerpt?: string }>;
}

/** Reads the gov-wordpress REST API (core wp/v2 routes plus gov/v1/search). */
export class WordPressSource implements Source {
  readonly name = 'wordpress';
  private readonly base: string;
  private readonly fetchFn: FetchFn;
  private readonly revalidate: number;
  private readonly timeZone: string;

  constructor(options: SourceOptions) {
    this.base = options.baseUrl.replace(/\/+$/, '');
    this.fetchFn = options.fetch ?? fetch;
    this.revalidate = options.revalidate ?? 300;
    this.timeZone = options.timeZone ?? 'UTC';
    this.lang = otherLang(options);
  }

  /** Polylang and WPML both filter the REST API by ?lang=. */
  private readonly lang: string;

  normalize(post: WpPost, section: Section): Item {
    const fields: Record<string, string> = {};
    for (const [key, def] of Object.entries(section.fields)) {
      const v = post.meta?.[`gov_${key}`];
      if (def.type === 'checkbox') {
        if (flagValue(v)) fields[key] = '1';
      } else if (v !== undefined && v !== null && v !== '') {
        fields[key] = String(v);
      }
    }
    const terms = (post._embedded?.['wp:term'] ?? [])
      .flat()
      .filter((t) => t.taxonomy && section.vocabularies.includes(t.taxonomy))
      .map((t) => plainText(t.name));
    return {
      id: String(post.id),
      slug: post.slug,
      section: section.path,
      title: plainText(post.title?.rendered),
      summary: plainText(post.excerpt?.rendered),
      bodyHtml: post.content?.rendered ?? '',
      published: post.date,
      fields,
      terms,
    };
  }

  private url(type: string, query: Record<string, string>): string {
    const qs = new URLSearchParams({ _embed: 'wp:term', ...query });
    if (this.lang) qs.set('lang', this.lang);
    return `${this.base}/wp-json/wp/v2/${type}?${qs}`;
  }

  async list(section: Section, options: ListOptions = {}): Promise<Item[]> {
    const posts = await getJson<WpPost[]>(this.fetchFn, this.url(section.type, { per_page: '100' }), this.revalidate);
    return arrange((posts ?? []).map((p) => this.normalize(p, section)), section, options, this.timeZone);
  }

  async get(section: Section, slug: string): Promise<Item | null> {
    const posts = await getJson<WpPost[]>(this.fetchFn, this.url(section.type, { slug }), this.revalidate);
    return posts?.[0] ? this.normalize(posts[0], section) : null;
  }

  async search(query: string): Promise<SearchHit[]> {
    const data = await getJson<WpSearch>(
      this.fetchFn,
      `${this.base}/wp-json/gov/v1/search?${new URLSearchParams({ q: query, ...(this.lang ? { lang: this.lang } : {}) })}`,
      this.revalidate,
    );
    return (data?.results ?? []).map((r) => {
      const section = sectionByType(r.type);
      return {
        title: plainText(r.title),
        summary: r.excerpt ?? '',
        section: section?.path,
        slug: section ? lastSegment(r.url) : undefined,
        url: r.url,
      };
    });
  }

  async alerts(now = new Date()): Promise<Alert[]> {
    return activeAlerts(await this.list(ALERT_SECTION), now, this.timeZone);
  }

  async subscribe(email: string, lists: string[]): Promise<{ ok: boolean; errors: Record<string, string> }> {
    return postJson(this.fetchFn, `${this.base}/wp-json/gov/v1/subscribe`, { email, lists, consent: '1' });
  }
}
