import { plainText } from '../html';
import { ALERT_SECTION, sectionByType } from '../sections';
import type { Alert, Item, ListOptions, SearchHit, Section, Source } from '../types';
import { activeAlerts, arrange, flagValue, getJson, otherLang, postJson, type FetchFn, type SourceOptions } from './common';

interface JsonApiResource {
  type: string;
  id: string;
  attributes: Record<string, unknown>;
  relationships?: Record<string, { data: { type: string; id: string } | Array<{ type: string; id: string }> | null }>;
}

interface JsonApiDocument {
  data: JsonApiResource[];
  included?: JsonApiResource[];
}

interface DrupalSearch {
  results?: Array<{ id: number; title: string; url: string; type: string; summary?: string }>;
}

/** Field machine name used by gov_core's ModelManager. */
export function drupalField(type: string, key: string): string {
  return `field_${type.replace(/^gov_/, '')}_${key}`.slice(0, 32);
}

export function drupalVocabField(vid: string): string {
  return `field_${vid.replace(/^gov_/, '')}`.slice(0, 32);
}

/** Reads Drupal core JSON:API plus gov_search's /api/gov/search. */
export class DrupalSource implements Source {
  readonly name = 'drupal';
  private readonly base: string;
  private readonly fetchFn: FetchFn;
  private readonly revalidate: number;
  private readonly timeZone: string;

  constructor(options: SourceOptions) {
    this.base = options.baseUrl.replace(/\/+$/, '');
    this.fetchFn = options.fetch ?? fetch;
    this.revalidate = options.revalidate ?? 300;
    this.timeZone = options.timeZone ?? 'UTC';
    // Drupal serves translations under the language prefix: /es/jsonapi/…
    const lang = otherLang(options);
    this.read = lang ? `${this.base}/${lang}` : this.base;
  }

  private readonly read: string;

  private value(raw: unknown, included: Map<string, JsonApiResource>, rel?: JsonApiResource['relationships'], name?: string): string {
    if (raw === undefined && rel && name && rel[name]) {
      const data = rel[name].data;
      const first = Array.isArray(data) ? data[0] : data;
      const file = first ? included.get(`${first.type}:${first.id}`) : undefined;
      const uri = (file?.attributes.uri as { url?: string } | undefined)?.url;
      return uri ? (uri.startsWith('http') ? uri : `${this.base}${uri}`) : '';
    }
    if (raw === null || raw === undefined) return '';
    if (typeof raw === 'boolean') return flagValue(raw);
    if (typeof raw === 'object') {
      const o = raw as Record<string, unknown>;
      if ('uri' in o) return String(o.uri ?? '').replace(/^internal:/, this.base);
      if ('processed' in o) return String(o.processed ?? '');
      if ('value' in o) return String(o.value ?? '');
      return '';
    }
    return String(raw);
  }

  normalize(res: JsonApiResource, section: Section, includedList: JsonApiResource[] = []): Item {
    const included = new Map(includedList.map((r) => [`${r.type}:${r.id}`, r]));
    const a = res.attributes;
    const fields: Record<string, string> = {};
    for (const key of Object.keys(section.fields)) {
      const name = drupalField(section.type, key);
      const v = this.value(a[name], included, res.relationships, name);
      if (v !== '') fields[key] = v;
    }
    const terms: string[] = [];
    for (const vid of section.vocabularies) {
      const data = res.relationships?.[drupalVocabField(vid)]?.data;
      for (const ref of Array.isArray(data) ? data : data ? [data] : []) {
        const term = included.get(`${ref.type}:${ref.id}`);
        if (term) terms.push(String(term.attributes.name ?? ''));
      }
    }
    const body = a.field_gov_body as { processed?: string; value?: string } | null | undefined;
    return {
      id: res.id,
      slug: String(a.drupal_internal__nid ?? res.id),
      section: section.path,
      title: String(a.title ?? ''),
      summary: plainText(String(a.field_gov_summary ?? '')),
      bodyHtml: body?.processed ?? body?.value ?? '',
      published: String(a.created ?? ''),
      fields,
      terms,
    };
  }

  private url(section: Section, query: Record<string, string>): string {
    const include = [
      ...section.vocabularies.map(drupalVocabField),
      ...Object.entries(section.fields).filter(([, f]) => f.type === 'attachment').map(([k]) => drupalField(section.type, k)),
    ];
    const qs = new URLSearchParams({ 'filter[status]': '1', ...query });
    if (include.length) qs.set('include', include.join(','));
    return `${this.read}/jsonapi/node/${section.type}?${qs}`;
  }

  async list(section: Section, options: ListOptions = {}): Promise<Item[]> {
    const doc = await getJson<JsonApiDocument>(this.fetchFn, this.url(section, { 'page[limit]': '50', sort: '-created' }), this.revalidate);
    const items = (doc?.data ?? []).map((r) => this.normalize(r, section, doc?.included));
    return arrange(items, section, options, this.timeZone);
  }

  async get(section: Section, slug: string): Promise<Item | null> {
    if (!/^\d+$/.test(slug)) return null;
    const doc = await getJson<JsonApiDocument>(this.fetchFn, this.url(section, { 'filter[drupal_internal__nid]': slug }), this.revalidate);
    return doc?.data?.[0] ? this.normalize(doc.data[0], section, doc.included) : null;
  }

  async search(query: string): Promise<SearchHit[]> {
    const data = await getJson<DrupalSearch>(this.fetchFn, `${this.read}/api/gov/search?${new URLSearchParams({ q: query })}`, this.revalidate);
    return (data?.results ?? []).map((r) => {
      const section = sectionByType(r.type);
      return { title: r.title, summary: r.summary ?? '', section: section?.path, slug: section ? String(r.id) : undefined, url: r.url };
    });
  }

  async alerts(now = new Date()): Promise<Alert[]> {
    return activeAlerts(await this.list(ALERT_SECTION), now, this.timeZone);
  }

  async subscribe(email: string, lists: string[]): Promise<{ ok: boolean; errors: Record<string, string> }> {
    return postJson(this.fetchFn, `${this.base}/api/gov/subscribe?_format=json`, { email, lists, consent: '1' });
  }
}
