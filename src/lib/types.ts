export type FieldType =
  | 'text' | 'textarea' | 'url' | 'email' | 'tel' | 'date' | 'datetime'
  | 'number' | 'select' | 'checkbox' | 'attachment' | 'post';

export interface FieldDef {
  label: string;
  type: FieldType;
}

/** One kind of content, shared by the WordPress and Drupal starters. */
export interface Section {
  /** URL segment, e.g. "events". */
  path: string;
  /** Content type machine name in both CMSs, e.g. "gov_event". */
  type: string;
  label: string;
  singular: string;
  /** Vocabulary / taxonomy machine names attached to the type. */
  vocabularies: string[];
  fields: Record<string, FieldDef>;
  /** Field shown as the date on cards; "published" uses the post date. */
  dateField: string;
  /** Only items whose dateField is in the future are listed. */
  upcoming?: boolean;
  /** schema.org type used for JSON-LD on detail pages. */
  schema: string;
  /** Short line under the section title. */
  intro: string;
}

/** A content item, normalised from either CMS. */
export interface Item {
  id: string;
  slug: string;
  section: string;
  title: string;
  summary: string;
  bodyHtml: string;
  /** ISO date of publication. */
  published: string;
  /** Field values keyed by the model key ("start", "location"…), as strings. */
  fields: Record<string, string>;
  terms: string[];
}

export interface Alert {
  title: string;
  severity: 'emergency' | 'warning' | 'info';
  link?: string;
}

export interface SearchHit {
  title: string;
  summary: string;
  section?: string;
  slug?: string;
  url: string;
}

export interface ListOptions {
  limit?: number;
  upcoming?: boolean;
  now?: Date;
}

export interface Source {
  name: string;
  list(section: Section, options?: ListOptions): Promise<Item[]>;
  get(section: Section, slug: string): Promise<Item | null>;
  search(query: string): Promise<SearchHit[]>;
  alerts(now?: Date): Promise<Alert[]>;
  /** Starts a newsletter sign-up the visitor agreed to; the CMS sends the confirmation email. */
  subscribe(email: string, lists: string[]): Promise<{ ok: boolean; errors: Record<string, string> }>;
}
