import Link from 'next/link';
import { localPath, t, type Lang } from '@/lib/i18n';
import { currentLang, localSource } from '@/lib/lang';
import type { Theme } from '@/lib/config';
import type { Item, Section } from '@/lib/types';
import { ItemCard, ItemList } from './ItemCard';
import { QuickLinks, Stats } from './QuickLinks';
import { STAT_SECTION } from '@/lib/sections';
import { SearchForm } from './SearchForm';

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

function Block({ title, data, variant = 'grid', lang }: { title?: string; data?: { section: Section; items: Item[] }; variant?: 'grid' | 'list'; lang: Lang }) {
  if (!data || !data.items.length) return null;
  const { section, items } = data;
  return (
    <section className="block" aria-labelledby={`h-${section.path}`}>
      <div className="wrap">
        <div className="block-head">
          <h2 id={`h-${section.path}`}>{title ?? t(lang, `section.${section.path}`)}</h2>
          <Link href={localPath(lang, `/${section.path}`)}>{t(lang, 'allOf', t(lang, `section.${section.path}`).toLowerCase())}</Link>
        </div>
        {variant === 'grid'
          ? <div className="grid">{items.map((i) => <ItemCard key={i.id} item={i} section={section} />)}</div>
          : <ItemList items={items} section={section} />}
      </div>
    </section>
  );
}

function Column({ data, lang }: { data?: { section: Section; items: Item[] }; lang: Lang }) {
  if (!data || !data.items.length) return null;
  return (
    <div>
      <div className="block-head">
        <h2>{t(lang, `section.${data.section.path}`)}</h2>
        <Link href={localPath(lang, `/${data.section.path}`)}>{t(lang, 'all')}</Link>
      </div>
      <ItemList items={data.items} section={data.section} />
    </div>
  );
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
  if (theme === 'destination') {
    const d = await load(sections, { events: 6, places: 6, news: 3 });
    return (
      <>
        <section className="hero">
          <div className="wrap">
            <h1>{t(lang, 'discover', town)}</h1>
            <p>{tagline}</p>
            <SearchForm id="q-hero" label={t(lang, 'searchThingsToDo')} lang={lang} />
          </div>
        </section>
        <Block title={t(lang, 'comingUp')} data={d.events} lang={lang} />
        <Block title={t(lang, 'thingsToDo')} data={d.places} lang={lang} />
        <Block title={t(lang, 'stories')} data={d.news} lang={lang} />
      </>
    );
  }

  if (theme === 'institutional') {
    const d = await load(sections, { news: 5, events: 4, meetings: 4, documents: 4, 'capital-projects': 3, 'get-involved': 3, media: 3 });
    const [lead, ...rest] = d.news?.items ?? [];
    return (
      <>
        <section className="hero">
          <div className="wrap two-col">
            <div>
              <p className="meta">{name}</p>
              {lead ? (
                <>
                  <h1><Link href={localPath(lang, `/news/${lead.slug}`)} style={{ color: 'inherit', textDecoration: 'none' }}>{lead.title}</Link></h1>
                  <p>{lead.summary}</p>
                </>
              ) : (
                <><h1>{name}</h1><p>{tagline}</p></>
              )}
            </div>
            <div style={{ alignSelf: 'end' }}><SearchForm id="q-hero" lang={lang} /></div>
          </div>
        </section>
        <section className="block">
          <div className="wrap two-col">
            {d.news && rest.length > 0 && <Column data={{ section: d.news.section, items: rest }} lang={lang} />}
            <Column data={d.events} lang={lang} />
            <Column data={d.meetings} lang={lang} />
            <Column data={d.documents} lang={lang} />
          </div>
        </section>
        <Stats items={stats} lang={lang} />
        <Block data={d['get-involved']} lang={lang} />
        <Block data={d['capital-projects']} lang={lang} />
        <Block data={d.media} lang={lang} />
      </>
    );
  }

  if (theme === 'business-hub') {
    const d = await load(sections, { sites: 6, news: 4, events: 3, projects: 3, testimonials: 3, pricing: 3 });
    return (
      <>
        <section className="hero">
          <div className="wrap">
            <h1>{t(lang, 'grow', town)}</h1>
            <p>{tagline}</p>
            <Link className="button" href={localPath(lang, '/sites')}>{t(lang, 'seeSites')}</Link>
            <div className="stats">
              <div className="stat"><strong>{d.sites?.items.length ?? 0}</strong>{t(lang, 'statSites')}</div>
              <div className="stat"><strong>{d.events?.items.length ?? 0}</strong>{t(lang, 'statEvents')}</div>
              <div className="stat"><strong>{t(lang, 'oneDay')}</strong>{t(lang, 'statContact')}</div>
            </div>
          </div>
        </section>
        <Block title={t(lang, 'availableSites')} data={d.sites} lang={lang} />
        <Block title={t(lang, 'businessNews')} data={d.news} variant="list" lang={lang} />
        <Block data={d.events} lang={lang} />
        <Block title={t(lang, 'ourWork')} data={d.projects} lang={lang} />
        <Block title={t(lang, 'clientsSay')} data={d.testimonials} lang={lang} />
        <Block data={d.pricing} lang={lang} />
      </>
    );
  }

  // civic-clear: task first.
  const d = await load(sections, { services: 8, news: 4, events: 4, departments: 6 });
  const links = await (await localSource()).quickLinks().catch(() => []);
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <h1>{name}</h1>
          <p>{tagline}</p>
          <SearchForm id="q-hero" lang={lang} />
        </div>
      </section>
      {links.length > 0 && (
        <section className="block">
          <div className="wrap"><QuickLinks links={links} lang={lang} /></div>
        </section>
      )}
      {!links.length && d.services && d.services.items.length > 0 && (
        <section className="block" aria-labelledby="h-tasks">
          <div className="wrap">
            <h2 id="h-tasks">{t(lang, 'howDoI')}</h2>
            <ul className="task-grid">
              {d.services.items.map((s) => <li key={s.id}><Link href={localPath(lang, `/services/${s.slug}`)}>{s.title}</Link></li>)}
            </ul>
          </div>
        </section>
      )}
      <Stats items={stats} lang={lang} />
      <section className="block">
        <div className="wrap two-col">
          <Column data={d.news} lang={lang} />
          <Column data={d.events} lang={lang} />
        </div>
      </section>
      <Block data={d.departments} lang={lang} />
    </>
  );
}
