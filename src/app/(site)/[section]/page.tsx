import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ItemCard } from '@/components/ItemCard';
import { siteConfig } from '@/lib/config';
import { createSource } from '@/lib/source';

export const revalidate = 300;

type Props = { params: Promise<{ section: string }>; searchParams: Promise<{ topic?: string; past?: string }> };

function find(path: string) {
  return siteConfig().sections.find((s) => s.path === path);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const section = find((await params).section);
  return section ? { title: section.label, description: section.intro } : {};
}

export default async function SectionPage({ params, searchParams }: Props) {
  const section = find((await params).section);
  if (!section) notFound();
  const { topic, past } = await searchParams;
  const showPast = past === '1' && !!section.upcoming;
  let items = await createSource().list(section, { upcoming: showPast ? false : undefined });
  const topics = [...new Set(items.flatMap((i) => i.terms))].sort();
  if (topic) items = items.filter((i) => i.terms.includes(topic));

  return (
    <div className="wrap">
      <header className="page-head">
        <nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link></nav>
        <h1>{section.label}</h1>
        <p className="lead">{section.intro}</p>
        {topics.length > 1 && (
          <nav aria-label="Filter by topic">
            <ul className="tags">
              <li><Link href={`/${section.path}`} aria-current={!topic ? 'page' : undefined}>All</Link></li>
              {topics.map((t) => (
                <li key={t}><Link href={`/${section.path}?topic=${encodeURIComponent(t)}`} aria-current={topic === t ? 'page' : undefined}>{t}</Link></li>
              ))}
            </ul>
          </nav>
        )}
      </header>
      {items.length ? (
        <div className="grid" style={{ paddingBottom: '3rem' }}>
          {items.map((i) => <ItemCard key={i.id} item={i} section={section} />)}
        </div>
      ) : (
        <p style={{ paddingBottom: '3rem' }}>Nothing here yet.</p>
      )}
      {section.upcoming && (
        <p style={{ paddingBottom: '3rem' }}>
          {showPast ? <Link href={`/${section.path}`}>Show upcoming</Link> : <Link href={`/${section.path}?past=1`}>Show past {section.label.toLowerCase()} too</Link>}
        </p>
      )}
    </div>
  );
}
