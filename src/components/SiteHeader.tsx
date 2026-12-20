import Link from 'next/link';
import type { Section } from '@/lib/types';

const PRIMARY: Record<string, string[]> = {
  'civic-clear': ['services', 'departments', 'news', 'events', 'meetings'],
  destination: ['places', 'events', 'news'],
  institutional: ['news', 'events', 'documents', 'directory', 'meetings'],
  'business-hub': ['sites', 'projects', 'pricing', 'news', 'events'],
};

export function SiteHeader({ name, theme, sections, base = '' }: { name: string; theme: string; sections: Section[]; base?: string }) {
  const wanted = PRIMARY[theme] ?? PRIMARY['civic-clear'];
  const nav = wanted.map((p) => sections.find((s) => s.path === p)).filter((s): s is Section => !!s);
  return (
    <header className="site-header">
      <div className="wrap">
        <Link className="brand" href={base || '/'}>{name}</Link>
        <nav aria-label="Main">
          <ul>
            {nav.map((s) => (
              <li key={s.path}><Link href={`/${s.path}`}>{s.label}</Link></li>
            ))}
          </ul>
        </nav>
        <form className="search-mini" role="search" action="/search">
          <label className="visually-hidden" htmlFor="q-mini">Search</label>
          <input id="q-mini" name="q" type="search" placeholder="Search" />
        </form>
      </div>
    </header>
  );
}
