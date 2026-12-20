import Link from 'next/link';
import { localPath, t, type Lang } from '@/lib/i18n';
import { currentLang, localSource } from '@/lib/lang';
import type { Theme } from '@/lib/config';
import type { Item, Section } from '@/lib/types';
import { Block, Column, Hero, Split, Tasks } from './Blocks';
import { Stats } from './QuickLinks';
import { STAT_SECTION } from '@/lib/sections';

interface HomeProps {
  theme: Theme;
  name: string;
  tagline: string;
  sections: Section[];
}

type Loaded = Record<string, { section: Section; items: Item[] }>;

async function load(sections: Section[], wanted: Record<string, number>): Promise<Loaded> {
  const source = await localSource();
  const out: Loaded = {};
  await Promise.all(
    Object.entries(wanted).map(async ([path, limit]) => {
      const section = sections.find((s) => s.path === path);
      if (section) out[path] = { section, items: await source.list(section, { limit }) };
    }),
  );
  return out;
}

/** Figures for the "By the numbers" band, if the CMS has any. */
async function figures() {
  const source = await localSource();
  const items = await source.list(STAT_SECTION, { limit: 6 }).catch(() => []);
  return items.filter((i) => i.fields.value).map((i) => ({ value: i.fields.value, label: i.title, link: i.fields.link, target: i.fields.target, trend: i.fields.trend }));
}

/** The home page; each design orders and shapes the blocks differently. */
export async function Home({ theme, name, tagline, sections }: HomeProps) {
  const lang = await currentLang();
  const stats = await figures();
  const town = name.replace(/^(City|Town|Village|County) of /i, '');
  const links = await (await localSource()).quickLinks().catch(() => []);
  const popular = links.slice(0, 4);
  const lp = (p: string) => localPath(lang, p);

  if (theme === 'destination') {
    const d = await load(sections, { events: 6, places: 6, news: 3 });
    return (
      <>
        <Hero layout="full" eyebrow={name} title={t(lang, 'discover', town)} lead={tagline} lang={lang} search={t(lang, 'searchThingsToDo')} />
        <Block title={t(lang, 'comingUp')} data={d.events} lang={lang} />
        <Block title={t(lang, 'thingsToDo')} data={d.places} alt lang={lang} />
        <Block title={t(lang, 'stories')} data={d.news} variant="feature" lang={lang} />
        <Tasks links={links} lang={lang} />
        <div style={{ height: '4rem' }} />
      </>
    );
  }

  if (theme === 'institutional') {
    const d = await load(sections, { news: 5, events: 4, meetings: 4, documents: 4, 'capital-projects': 3, 'get-involved': 3, media: 3 });
    const [lead] = d.news?.items ?? [];
    return (
      <>
        <Hero layout="split" eyebrow={name} lang={lang} popular={popular}
          title={lead ? <Link href={lp(`/news/${lead.slug}`)} style={{ color: 'inherit', textDecoration: 'none' }}>{lead.title}</Link> : name}
          lead={lead ? lead.summary : tagline} />
        <Tasks links={links} lang={lang} />
        <section className="k-section">
          <div className="k-wrap k-columns">
            <Column data={d.meetings} lang={lang} />
            <Column data={d.documents} lang={lang} />
          </div>
        </section>
        <Block title={t(lang, 'k.latest')} data={d.news && { ...d.news, items: d.news.items.slice(1) }} alt lang={lang} />
        <Block title={t(lang, 'k.upcoming')} data={d.events} lang={lang} />
        <Stats items={stats} lang={lang} />
        <Block data={d['get-involved']} lang={lang} />
        <Block data={d['capital-projects']} alt lang={lang} />
        <Block data={d.media} lang={lang} />
      </>
    );
  }

  if (theme === 'business-hub') {
    const d = await load(sections, { sites: 6, news: 4, events: 3, projects: 3, testimonials: 3, pricing: 3 });
    return (
      <>
        <Hero layout="full" eyebrow={name} title={t(lang, 'grow', town)} lead={tagline} lang={lang} search={false}>
          <div className="k-actions">
            <Link className="k-btn" href={lp('/sites')}>{t(lang, 'seeSites')}</Link>
            {sections.some((s) => s.path === 'news') && <Link className="k-btn k-btn-ghost" href={lp('/news')}>{t(lang, 'businessNews')}</Link>}
          </div>
        </Hero>
        <Stats items={[
          { value: String(d.sites?.items.length ?? 0), label: t(lang, 'statSites') },
          { value: String(d.events?.items.length ?? 0), label: t(lang, 'statEvents') },
          { value: t(lang, 'oneDay'), label: t(lang, 'statContact') },
          ...stats,
        ].slice(0, 4)} lang={lang} />
        <Block title={t(lang, 'availableSites')} data={d.sites} lang={lang} />
        <Block title={t(lang, 'businessNews')} data={d.news} variant="feature" alt lang={lang} />
        <Block data={d.events} lang={lang} />
        <Block title={t(lang, 'ourWork')} data={d.projects} alt lang={lang} />
        <Block title={t(lang, 'clientsSay')} data={d.testimonials} lang={lang} />
        <Block data={d.pricing} alt lang={lang} />
      </>
    );
  }

  // civic-clear: task first.
  const d = await load(sections, { services: 8, news: 4, events: 3, departments: 3 });
  return (
    <>
      <Hero layout="split" eyebrow={name} title={t(lang, 'k.help')} lead={tagline} lang={lang} popular={popular} />
      <Tasks links={links} services={d.services} lang={lang} />
      <Block title={t(lang, 'k.latest')} data={d.news} variant="feature" lang={lang} />
      <Block title={t(lang, 'k.upcoming')} data={d.events} alt lang={lang} />
      <Stats items={stats} lang={lang} />
      <Block data={d.departments} intro={t(lang, 'k.departmentsText')} lang={lang} />
      {sections.some((s) => s.path === 'get-involved') && (
        <Split title={t(lang, 'k.involved')} text={t(lang, 'k.involvedText')} href={lp('/get-involved')} label={t(lang, 'k.involved')} />
      )}
    </>
  );
}
