import Link from 'next/link';
import { formatDate } from '@/lib/dates';
import { TIME_ZONE } from '@/lib/source';
import type { Item, Section } from '@/lib/types';

export function itemDate(item: Item, section: Section): string {
  if (!section.dateField) return '';
  const raw = section.dateField === 'published' ? item.published : item.fields[section.dateField];
  return formatDate(raw, TIME_ZONE);
}

export function ItemCard({ item, section, compact = false }: { item: Item; section: Section; compact?: boolean }) {
  const date = itemDate(item, section);
  const place = item.fields.location || item.fields.address?.split('\n')[0];
  return (
    <article className="card">
      {date && <p className="meta">{date}</p>}
      <h3><Link href={`/${section.path}/${item.slug}`}>{item.title}</Link></h3>
      {!compact && item.summary && <p>{item.summary}</p>}
      {place && <p className="meta">{place}</p>}
      {!compact && item.terms.length > 0 && (
        <ul className="tags" aria-label="Topics">{item.terms.map((t) => <li key={t}>{t}</li>)}</ul>
      )}
    </article>
  );
}

export function ItemList({ items, section }: { items: Item[]; section: Section }) {
  return (
    <ul className="list">
      {items.map((item) => {
        const date = itemDate(item, section);
        return (
          <li key={item.id}>
            {date && <span className="meta">{date} · </span>}
            <Link href={`/${section.path}/${item.slug}`}>{item.title}</Link>
          </li>
        );
      })}
    </ul>
  );
}
