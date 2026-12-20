/**
 * Address lookup, the same rules as gov-lookup (WordPress) and gov_lookup (Drupal):
 * a zone lists streets with optional house-number ranges and odd/even sides.
 */

const WORDS: Record<string, string> = {
  street: 'st', avenue: 'ave', av: 'ave', road: 'rd', drive: 'dr', boulevard: 'blvd', lane: 'ln',
  court: 'ct', place: 'pl', circle: 'cir', parkway: 'pkwy', highway: 'hwy', terrace: 'ter', trail: 'trl',
  north: 'n', south: 's', east: 'e', west: 'w',
};

export interface Range { street: string; from: number; to: number; side: '' | 'odd' | 'even' }

export interface LookupAnswer { label: string; value: string }
export interface LookupResult { zone: string; answers: Record<string, LookupAnswer> }

/** Answer fields in the order residents see them. */
export const ZONE_FIELDS: Record<string, string> = {
  trash_day: 'Trash pickup day',
  recycling: 'Recycling',
  yard_waste: 'Yard waste',
  district: 'Council district',
  council_member: 'Council member',
  polling_place: 'Polling place',
  notes: 'Notes',
};

/** "N. Main Street" → "n main st". */
export function street(s: string): string {
  return s.replace(/[^A-Za-z0-9 ]+/g, ' ').toLowerCase().split(' ').filter(Boolean).map((w) => WORDS[w] ?? w).join(' ');
}

/** "123 Main Street, Apt 4" → [123, "main st"]. */
export function address(input: string): [number, string] | null {
  const first = (input.split(',')[0] ?? '').trim();
  const m = /^(\d{1,6})[A-Za-z]?\s+(.{2,80})$/.exec(first);
  if (!m) return null;
  const s = street(m[2].replace(/\s+(apt|unit|suite|ste|#)\b.*$/i, ''));
  return s ? [Number(m[1]), s] : null;
}

export function ranges(text: string): Range[] {
  const out: Range[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    const m = /^(.+?)(?:\s+(\d+)\s*-\s*(\d+))?(?:\s+(odd|even))?$/i.exec(line);
    if (!line || !m) continue;
    const s = street(m[1]);
    if (!s) continue;
    out.push({ street: s, from: m[2] ? Number(m[2]) : 0, to: m[3] ? Number(m[3]) : Number.MAX_SAFE_INTEGER, side: (m[4]?.toLowerCase() ?? '') as Range['side'] });
  }
  return out;
}

export function matches(n: number, s: string, list: Range[]): boolean {
  return list.some((r) => r.street === s && n >= r.from && n <= r.to && !(r.side === 'odd' && n % 2 === 0) && !(r.side === 'even' && n % 2 === 1));
}

/** Zones (title + fields) that contain the address, with their answers. */
export function lookup(input: string, zones: Array<{ title: string; fields: Record<string, string> }>): LookupResult[] {
  const parsed = address(input);
  if (!parsed) return [];
  return zones
    .filter((z) => matches(parsed[0], parsed[1], ranges(z.fields.streets ?? '')))
    .map((z) => ({
      zone: z.title,
      answers: Object.fromEntries(Object.entries(ZONE_FIELDS).filter(([k]) => (z.fields[k] ?? '') !== '').map(([k, label]) => [k, { label, value: z.fields[k] }])),
    }));
}

/** Normalises a CMS answer ({results: [...]}) and drops anything malformed. */
export function toLookup(data: unknown): LookupResult[] {
  const results = (data as { results?: unknown })?.results;
  if (!Array.isArray(results)) return [];
  return results.filter((r) => r && typeof r === 'object' && typeof (r as LookupResult).zone === 'string').map((r) => {
    const answers: Record<string, LookupAnswer> = {};
    for (const [k, a] of Object.entries((r as LookupResult).answers ?? {})) {
      if (a && typeof a.label === 'string' && typeof a.value === 'string') answers[k] = { label: a.label, value: a.value };
    }
    return { zone: (r as LookupResult).zone, answers };
  });
}
