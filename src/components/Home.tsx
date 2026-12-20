import Link from 'next/link';
import { createSource } from '@/lib/source';
import type { Theme } from '@/lib/config';
import type { Item, Section } from '@/lib/types';
import { ItemCard, ItemList } from './ItemCard';
import { SearchForm } from './SearchForm';

interface HomeProps {
  theme: Theme;
  name: string;
  tagline: string;
  sections: Section[];
}

type Loaded = Record<string, { section: Section; items: Item[] }>;

async function load(sections: Section[], wanted: Record<string, number>): Promise<Loaded> {
  const source = createSource();
  const out: Loaded = {};
  await Promise.all(
    Object.entries(wanted).map(async ([path, limit]) => {
      const section = sections.find((s) => s.path === path);
      if (section) out[path] = { section, items: await source.list(section, { limit }) };
    }),
  );
  return out;
}

function Block({ title, data, variant = 'grid' }: { title?: string; data?: { section: Section; items: Item[] }; variant?: 'grid' | 'list' }) {
  if (!data || !data.items.length) return null;
  const { section, items } = data;
  return (
    <section className="block" aria-labelledby={`h-${section.path}`}>
      <div className="wrap">
        <div className="block-head">
          <h2 id={`h-${section.path}`}>{title ?? section.label}</h2>
          <Link href={`/${section.path}`}>All {section.label.toLowerCase()}</Link>
        </div>
        {variant === 'grid'
          ? <div className="grid">{items.map((i) => <ItemCard key={i.id} item={i} section={section} />)}</div>
          : <ItemList items={items} section={section} />}
      </div>
    </section>
  );
}

function Column({ data }: { data?: { section: Section; items: Item[] } }) {
  if (!data || !data.items.length) return null;
  return (
    <div>
      <div className="block-head">
        <h2>{data.section.label}</h2>
        <Link href={`/${data.section.path}`}>All</Link>
      </div>
      <ItemList items={data.items} section={data.section} />
    </div>
  );
}

/** The home page; each design orders and shapes the blocks differently. */
export async function Home({ theme, name, tagline, sections }: HomeProps) {
  if (theme === 'destination') {
    const d = await load(sections, { events: 6, places: 6, news: 3 });
    return (
      <>
        <section className="hero">
          <div className="wrap">
            <h1>Discover {name.replace(/^(City|Town|Village|County) of /i, '')}</h1>
            <p>{tagline}</p>
            <SearchForm id="q-hero" label="Search things to do" />
          </div>
        </section>
        <Block title="Coming up" data={d.events} />
        <Block title="Things to do" data={d.places} />
        <Block title="Stories" data={d.news} />
      </>
    );
  }

  if (theme === 'institutional') {
    const d = await load(sections, { news: 5, events: 4, meetings: 4, documents: 4 });
    const [lead, ...rest] = d.news?.items ?? [];
    return (
      <>
        <section className="hero">
          <div className="wrap two-col">
            <div>
              <p className="meta">{name}</p>
              {lead ? (
                <>
                  <h1><Link href={`/news/${lead.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>{lead.title}</Link></h1>
                  <p>{lead.summary}</p>
                </>
              ) : (
                <><h1>{name}</h1><p>{tagline}</p></>
              )}
            </div>
            <div style={{ alignSelf: 'end' }}><SearchForm id="q-hero" /></div>
          </div>
        </section>
        <section className="block">
          <div className="wrap two-col">
            {d.news && rest.length > 0 && <Column data={{ section: d.news.section, items: rest }} />}
            <Column data={d.events} />
            <Column data={d.meetings} />
            <Column data={d.documents} />
          </div>
        </section>
      </>
    );
  }

  if (theme === 'business-hub') {
    const d = await load(sections, { sites: 6, news: 4, events: 3, projects: 3, testimonials: 3, pricing: 3 });
    return (
      <>
        <section className="hero">
          <div className="wrap">
            <h1>Grow your business in {name.replace(/^(City|Town|Village|County) of /i, '')}</h1>
            <p>{tagline}</p>
            <Link className="button" href="/sites">See available sites</Link>
            <div className="stats">
              <div className="stat"><strong>{d.sites?.items.length ?? 0}</strong>sites and buildings listed</div>
              <div className="stat"><strong>{d.events?.items.length ?? 0}</strong>upcoming business events</div>
              <div className="stat"><strong>1 day</strong>to reach a staff contact</div>
            </div>
          </div>
        </section>
        <Block title="Available sites" data={d.sites} />
        <Block title="Business news" data={d.news} variant="list" />
        <Block title="Events" data={d.events} />
        <Block title="Our work" data={d.projects} />
        <Block title="What clients say" data={d.testimonials} />
        <Block title="Pricing" data={d.pricing} />
      </>
    );
  }

  // civic-clear: task first.
  const d = await load(sections, { services: 8, news: 4, events: 4, departments: 6 });
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <h1>{name}</h1>
          <p>{tagline}</p>
          <SearchForm id="q-hero" />
        </div>
      </section>
      {d.services && d.services.items.length > 0 && (
        <section className="block" aria-labelledby="h-tasks">
          <div className="wrap">
            <h2 id="h-tasks">How do I…</h2>
            <ul className="task-grid">
              {d.services.items.map((s) => <li key={s.id}><Link href={`/services/${s.slug}`}>{s.title}</Link></li>)}
            </ul>
          </div>
        </section>
      )}
      <section className="block">
        <div className="wrap two-col">
          <Column data={d.news} />
          <Column data={d.events} />
        </div>
      </section>
      <Block data={d.departments} />
    </>
  );
}
