import { toInstant } from '../dates';
import type { Alert, FormDef, FormField, FormResult, Item, ListOptions, Redirect, Section } from '../types';

export type FetchFn = (input: string, init?: RequestInit & { next?: { revalidate?: number } }) => Promise<Response>;

export interface SourceOptions {
  baseUrl: string;
  fetch?: FetchFn;
  revalidate?: number;
  timeZone?: string;
  /** Language to read content in; the CMS default language when empty or equal to defaultLang. */
  lang?: string;
  defaultLang?: string;
}

/** The language a source should ask for, or '' for the CMS default. */
export function otherLang(options: SourceOptions): string {
  const l = options.lang ?? '';
  return /^[a-z]{2}$/.test(l) && l !== (options.defaultLang ?? 'en') ? l : '';
}

/** Checkbox values: WordPress stores "1", Drupal sends true. */
export function flagValue(v: unknown): string {
  return v === true || v === 1 || v === '1' || v === 'true' ? '1' : '';
}

/** Applies the "upcoming" filter and the section's sort order. */
export function arrange(items: Item[], section: Section, options: ListOptions, timeZone: string): Item[] {
  const now = options.now ?? new Date();
  // A quote is shown only when the person agreed to have it published with their name.
  if (section.path === 'testimonials') items = items.filter((i) => i.fields.consent === '1');
  const key = section.dateField;
  const when = (item: Item): number | null => {
    const raw = key === 'published' || !key ? item.published : item.fields[key];
    return toInstant(raw, timeZone)?.getTime() ?? null;
  };
  let out = items;
  const upcoming = options.upcoming ?? section.upcoming ?? false;
  if (section.order) {
    const { field, dir } = section.order;
    const n = (i: Item) => Number(i.fields[field] ?? 0) || 0;
    out = [...out].sort((a, b) => (dir === 'asc' ? n(a) - n(b) : n(b) - n(a)) || a.title.localeCompare(b.title));
  } else if (upcoming && key) {
    const until = section.until;
    const ends = (i: Item): number | null => {
      if (!until || !i.fields[until]) return when(i);
      // A date without a time ends at the end of that day.
      const raw = i.fields[until];
      return toInstant(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T23:59` : raw, timeZone)?.getTime() ?? when(i);
    };
    out = out.filter((i) => {
      const t = ends(i);
      return t !== null && t >= now.getTime();
    });
    out = [...out].sort((a, b) => (when(a) ?? 0) - (when(b) ?? 0));
  } else if (key) {
    out = [...out].sort((a, b) => (when(b) ?? 0) - (when(a) ?? 0));
  } else {
    out = [...out].sort((a, b) => a.title.localeCompare(b.title));
  }
  return options.limit ? out.slice(0, options.limit) : out;
}

export async function getJson<T>(fetchFn: FetchFn, url: string, revalidate: number): Promise<T | null> {
  try {
    const res = await fetchFn(url, { headers: { Accept: 'application/json' }, next: { revalidate } });
    if (!res.ok) {
      if (res.status !== 404) console.error(`[gov-next] ${res.status} from ${url}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.error(`[gov-next] request failed: ${url}`, err);
    return null;
  }
}

/** Alerts that have not expired, most severe first. */
export function activeAlerts(items: Item[], now: Date, timeZone: string, toInstantFn = toInstant): Alert[] {
  const rank = { emergency: 0, warning: 1, info: 2 } as const;
  return items
    .filter((i) => {
      const exp = toInstantFn(i.fields.expires, timeZone);
      return !exp || exp.getTime() > now.getTime();
    })
    .map((i) => ({
      title: i.title,
      severity: (['emergency', 'warning', 'info'].includes(i.fields.severity) ? i.fields.severity : 'info') as Alert['severity'],
      link: i.fields.link || undefined,
    }))
    .sort((a, b) => rank[a.severity] - rank[b.severity]);
}

/** Posts JSON to the CMS and maps its { ok, errors } answer. */
export async function postJson(fetchFn: FetchFn, url: string, body: unknown): Promise<{ ok: boolean; errors: Record<string, string> }> {
  try {
    const res = await fetchFn(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; errors?: Record<string, string> };
    if (res.status === 429) return { ok: false, errors: { form: 'too_many' } };
    return { ok: !!data.ok && res.ok, errors: data.errors ?? (res.ok ? {} : { form: 'failed' }) };
  } catch {
    return { ok: false, errors: { form: 'failed' } };
  }
}

/** Normalises a CMS form definition (same JSON from WordPress and Drupal). */
export function toFormDef(raw: unknown): FormDef | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (r.id === undefined || !Array.isArray(r.fields)) return null;
  const types = ['text', 'email', 'tel', 'number', 'date', 'textarea', 'select', 'radio', 'checkbox'];
  const fields = (r.fields as Array<Record<string, unknown>>)
    .filter((f) => types.includes(String(f.type)) && /^[a-z0-9_]+$/.test(String(f.name)))
    .map((f) => ({
      type: String(f.type) as FormField['type'],
      label: String(f.label ?? ''),
      name: String(f.name),
      required: !!f.required,
      options: Array.isArray(f.options) ? f.options.map(String) : [],
    }));
  return { id: String(r.id), title: String(r.title ?? ''), intro: String(r.intro ?? ''), fields, full: !!r.full };
}

/** Sends form values to the CMS form API. */
export async function sendForm(fetchFn: FetchFn, url: string, values: Record<string, string>): Promise<FormResult> {
  try {
    const res = await fetchFn(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ values }),
      cache: 'no-store',
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; errors?: Record<string, string>; message?: string };
    if (res.status === 429) return { ok: false, errors: { form: 'too_many' } };
    return { ok: !!data.ok && res.ok, errors: data.errors ?? (res.ok ? {} : { form: 'failed' }), message: data.message };
  } catch {
    return { ok: false, errors: { form: 'failed' } };
  }
}

/** Reads a redirect answer; only site-relative paths and https addresses are followed. */
export function toRedirect(raw: unknown): Redirect | null {
  const r = raw as { target?: unknown; code?: unknown } | null;
  const target = typeof r?.target === 'string' ? r.target : '';
  if (!(/^\/(?!\/)/.test(target) || /^https:\/\//.test(target))) return null;
  const code = Number(r?.code);
  return { target, code: [301, 302, 307, 308].includes(code) ? code : 301 };
}
