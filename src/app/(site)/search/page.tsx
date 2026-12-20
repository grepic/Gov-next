import type { Metadata } from 'next';
import Link from 'next/link';
import { SearchForm } from '@/components/SearchForm';
import { createSource } from '@/lib/source';

export const metadata: Metadata = { title: 'Search' };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? '').trim().slice(0, 200);
  const hits = q ? await createSource().search(q) : [];
  return (
    <div className="wrap" style={{ paddingBottom: '3rem' }}>
      <header className="page-head">
        <h1>Search</h1>
        <SearchForm id="q-page" defaultValue={q} />
      </header>
      {q && (
        <>
          <p role="status">{hits.length} result{hits.length === 1 ? '' : 's'} for “{q}”</p>
          <ul className="list">
            {hits.map((h, i) => (
              <li key={i}>
                <h3>{h.section && h.slug ? <Link href={`/${h.section}/${h.slug}`}>{h.title}</Link> : <a href={h.url}>{h.title}</a>}</h3>
                {h.summary && <p>{h.summary}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
