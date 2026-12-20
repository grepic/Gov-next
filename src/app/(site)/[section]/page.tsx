import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DetailExtras } from '@/components/DetailExtras';
import { ItemCard } from '@/components/ItemCard';
import { PAGE_SECTION } from '@/lib/sections';
import { absUrl } from '@/lib/seo';
import { siteConfig } from '@/lib/config';
import { t } from '@/lib/i18n';
import { currentLang, i18n, localSource } from '@/lib/lang';
import { followRedirect } from '@/lib/moved';
import { pageMeta, siteUrl } from '@/lib/seo';

export const revalidate = 300;

type Props = { params: Promise<{ section: string }>; searchParams: Promise<{ topic?: string; past?: string; department?: string }> };

function find(path: string) {
  return siteConfig().sections.find((s) => s.path === path);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const section = find((await params).section);
  const lang = await currentLang();
  if (!section) {
    const page = await (await localSource()).page((await params).section).catch(() => null);
    return page ? pageMeta(`/${page.slug}`, page.title, page.summary) : {};
  }
  const meta = await pageMeta(`/${section.path}`, t(lang, `section.${section.path}`), t(lang, `intro.${section.path}`));
  meta.alternates = { ...meta.alternates, types: { 'application/rss+xml': `${siteUrl()}/${section.path}/feed.xml` } };
  return meta;
}

/** A standalone page at /<slug> (About, Report a concern), with its form if it has one. */
async function StandalonePage({ slug }: { slug: string }) {
  const page = await (await localSource()).page(slug).catch(() => null);
  if (!page) return null;
  const { lang, lp } = await i18n();
  return (
    <div className="wrap">
      <header className="page-head">
        <nav className="breadcrumb" aria-label={t(lang, 'breadcrumb')}><Link href={lp('/')}>{t(lang, 'home')}</Link></nav>
        <h1>{page.title}</h1>
      </header>
      <div className="detail-single">
        {/* Body HTML comes from the site's own CMS editors. */}
        <div className="body-html" dangerouslySetInnerHTML={{ __html: page.bodyHtml || `<p>${page.summary.replace(/</g, '&lt;')}</p>` }} />
        <DetailExtras item={page} section={PAGE_SECTION} url={absUrl(lang, `/${page.slug}`)} lang={lang} />
      </div>
    </div>
  );
}

export default async function SectionPage({ params, searchParams }: Props) {
  const section = find((await params).section);
  if (!section) {
    const page = await StandalonePage({ slug: (await params).section });
    if (page) return page;
    await followRedirect(`/${(await params).section}`);
    notFound();
  }
  const { topic, past, department } = await searchParams;
  const { lang, lp } = await i18n();
  const showPast = past === '1' && !!section.upcoming;
  const source = await localSource();
  let items = await source.list(section, { upcoming: showPast ? false : undefined });
  const topics = [...new Set(items.flatMap((i) => i.terms))].sort();
  if (topic) items = items.filter((i) => i.terms.includes(topic));
  // Department calendars: /events?department=<id or slug>.
  let deptName = '';
  if (department && section.fields.department) {
    const deptSection = find('departments');
    const depts = deptSection ? await source.list(deptSection) : [];
    const dept = depts.find((d) => d.id === department || d.slug === department);
    deptName = dept?.title ?? '';
    items = items.filter((i) => i.fields.department && (i.fields.department === department || i.fields.department === dept?.id || i.fields.department === dept?.slug));
  }

  return (
    <div className="wrap">
      <header className="page-head">
        <nav className="breadcrumb" aria-label={t(lang, 'breadcrumb')}><Link href={lp('/')}>{t(lang, 'home')}</Link></nav>
        <h1>{deptName ? t(lang, 'eventsOf', deptName) : t(lang, `section.${section.path}`)}</h1>
        <p className="lead">{t(lang, `intro.${section.path}`)}</p>
        {topics.length > 1 && (
          <nav aria-label={t(lang, 'filterTopic')}>
            <ul className="tags">
              <li><Link href={lp(`/${section.path}`)} aria-current={!topic ? 'page' : undefined}>{t(lang, 'all')}</Link></li>
              {topics.map((x) => (
                <li key={x}><Link href={lp(`/${section.path}?topic=${encodeURIComponent(x)}`)} aria-current={topic === x ? 'page' : undefined}>{x}</Link></li>
              ))}
            </ul>
          </nav>
        )}
      </header>
      {section.path === 'history' && items.length ? (
        <ol className="gov-timeline" style={{ paddingBottom: '3rem' }}>
          {items.map((i) => (
            <li key={i.id}>
              <p className="gov-timeline-date">{i.fields.date_label || i.fields.year}</p>
              <h2><Link href={lp(`/${section.path}/${encodeURIComponent(i.slug)}`)}>{i.title}</Link></h2>
              {i.summary && <p>{i.summary}</p>}
            </li>
          ))}
        </ol>
      ) : items.length ? (
        <div className="grid k-cards" style={{ paddingBottom: '3rem' }}>
          {items.map((i) => <ItemCard key={i.id} item={i} section={section} />)}
        </div>
      ) : (
        <p style={{ paddingBottom: '3rem' }}>{t(lang, 'nothingYet')}</p>
      )}
      <p><a href={`/${section.path}/feed.xml`}>{t(lang, 'rss')}</a></p>
      {section.upcoming && (
        <p style={{ paddingBottom: '3rem' }}>
          {showPast ? <Link href={lp(`/${section.path}`)}>{t(lang, 'showUpcoming')}</Link> : <Link href={lp(`/${section.path}?past=1`)}>{t(lang, 'showPast')}</Link>}
        </p>
      )}
    </div>
  );
}
