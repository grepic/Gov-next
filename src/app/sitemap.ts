import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/config';
import { createSource } from '@/lib/source';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const config = siteConfig();
  const base = process.env.GOV_SITE_URL ?? '';
  const source = createSource(config);
  const entries: MetadataRoute.Sitemap = [{ url: `${base}/` }];
  for (const section of config.sections) {
    entries.push({ url: `${base}/${section.path}` });
    for (const item of await source.list(section, { upcoming: false })) {
      entries.push({ url: `${base}/${section.path}/${item.slug}` });
    }
  }
  return entries;
}
