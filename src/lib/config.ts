import { SECTIONS } from './sections';
import type { Section } from './types';

export const THEMES = ['civic-clear', 'destination', 'institutional', 'business-hub'] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_LABELS: Record<Theme, string> = {
  'civic-clear': 'Civic Clear',
  destination: 'Destination',
  institutional: 'Institutional Editorial',
  'business-hub': 'Business Hub',
};

export const THEME_NOTES: Record<Theme, string> = {
  'civic-clear': 'Task-first city or county site: big search, top services, plain typography, strong contrast.',
  destination: 'Tourism and visitor site: photo-led hero, warm colours, rounded cards, events up front.',
  institutional: 'Authority, university unit or nonprofit: serif headings, editorial layout, quiet palette.',
  'business-hub': 'Economic development: dark header, figures and available sites first.',
};

export function isTheme(value: string | undefined): value is Theme {
  return !!value && (THEMES as readonly string[]).includes(value);
}

export interface SiteConfig {
  source: 'demo' | 'wordpress' | 'drupal';
  cmsUrl: string;
  theme: Theme;
  name: string;
  tagline: string;
  revalidate: number;
  sections: Section[];
  /** Email updates sign-up in the footer (gov_newsletter / gov-newsletter in the CMS). */
  newsletter: boolean;
}

export function siteConfig(env: Record<string, string | undefined> = process.env): SiteConfig {
  const source = env.GOV_SOURCE === 'wordpress' || env.GOV_SOURCE === 'drupal' ? env.GOV_SOURCE : 'demo';
  const wanted = (env.GOV_SECTIONS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  return {
    source,
    cmsUrl: (env.GOV_CMS_URL ?? '').replace(/\/+$/, ''),
    theme: isTheme(env.GOV_THEME) ? env.GOV_THEME : 'civic-clear',
    name: env.GOV_SITE_NAME || 'City of Riverton',
    tagline: env.GOV_SITE_TAGLINE || 'Services, news and events for residents and visitors',
    revalidate: Number(env.GOV_REVALIDATE) > 0 ? Number(env.GOV_REVALIDATE) : 300,
    sections: wanted.length ? SECTIONS.filter((s) => wanted.includes(s.path)) : SECTIONS,
    newsletter: env.GOV_NEWSLETTER ? env.GOV_NEWSLETTER === '1' : source === 'demo',
  };
}
