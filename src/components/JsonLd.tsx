import { toInstant } from '@/lib/dates';
import { TIME_ZONE } from '@/lib/source';
import type { Item, Section } from '@/lib/types';

export function jsonLd(item: Item, section: Section, url: string): Record<string, unknown> {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': section.schema,
    name: item.title,
    url,
  };
  if (item.summary) data.description = item.summary;
  const iso = (v?: string) => toInstant(v, TIME_ZONE)?.toISOString();
  if (section.schema === 'NewsArticle') {
    data.headline = item.title;
    data.datePublished = iso(item.published);
  }
  if (section.schema === 'Event') {
    data.startDate = iso(item.fields.start);
    if (item.fields.end) data.endDate = iso(item.fields.end);
    if (item.fields.location) data.location = { '@type': 'Place', name: item.fields.location, address: item.fields.address };
    data.eventAttendanceMode = item.fields.online_url
      ? 'https://schema.org/MixedEventAttendanceMode'
      : 'https://schema.org/OfflineEventAttendanceMode';
  }
  if (section.schema === 'Question') {
    data.acceptedAnswer = { '@type': 'Answer', text: item.summary };
  }
  if (section.schema === 'JobPosting') {
    data.title = item.title;
    data.datePosted = iso(item.published);
    if (item.fields.closing_date) data.validThrough = item.fields.closing_date;
    if (item.fields.employment_type) data.employmentType = item.fields.employment_type.toUpperCase().replace(/[^A-Z]+/g, '_');
  }
  return data;
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // Escape "<" so content can never close the script element.
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
