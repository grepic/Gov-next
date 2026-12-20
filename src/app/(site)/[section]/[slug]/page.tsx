import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FieldList } from '@/components/FieldList';
import { itemDate } from '@/components/ItemCard';
import { JsonLd, jsonLd } from '@/components/JsonLd';
import { siteConfig } from '@/lib/config';
import { createSource } from '@/lib/source';

export const revalidate = 300;

type Props = { params: Promise<{ section: string; slug: string }> };

async function load(params: Props['params']) {
  const { section: path, slug } = await params;
  const section = siteConfig().sections.find((s) => s.path === path);
  if (!section) return null;
  const item = await createSource().get(section, decodeURIComponent(slug));
  // Testimonials without the person's consent are never shown, not even by direct link.
  if (!item || (section.path === 'testimonials' && item.fields.consent !== '1')) return null;
  return { section, item };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await load(params);
  return found ? { title: found.item.title, description: found.item.summary } : {};
}

export default async function DetailPage({ params }: Props) {
  const found = await load(params);
  if (!found) notFound();
  const { section, item } = found;
  const date = itemDate(item, section);
  const url = `${process.env.GOV_SITE_URL ?? ''}/${section.path}/${item.slug}`;
  return (
    <div className="wrap">
      <JsonLd data={jsonLd(item, section, url)} />
      <header className="page-head">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link> / <Link href={`/${section.path}`}>{section.label}</Link>
        </nav>
        <h1>{item.title}</h1>
        {item.fields.subtitle && <p className="lead">{item.fields.subtitle}</p>}
        {date && <p className="meta">{date}</p>}
      </header>
      <div className="detail">
        <div>
          {/* Body HTML comes from the site's own CMS editors. */}
          <div className="body-html" dangerouslySetInnerHTML={{ __html: item.bodyHtml || `<p>${item.summary}</p>` }} />
          {item.terms.length > 0 && <ul className="tags" aria-label="Topics">{item.terms.map((t) => <li key={t}>{t}</li>)}</ul>}
        </div>
        <FieldList item={item} section={section} />
      </div>
    </div>
  );
}
