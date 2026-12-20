import Link from 'next/link';
import { t, type Lang } from '@/lib/i18n';
import { localSource } from '@/lib/lang';
import { sectionByPath } from '@/lib/sections';
import { mapEmbed, progress, shareLinks } from '@/lib/share';
import type { Item, Section } from '@/lib/types';
import { CmsForm } from './CmsForm';
import { ItemList } from './ItemCard';

const CALENDAR = ['events', 'meetings', 'programs'];

/** What a detail page adds under the text: giving progress, a map, a form, meetings, calendar and share links. */
export async function DetailExtras({ item, section, url, lang }: { item: Item; section: Section; url: string; lang: Lang }) {
  const source = await localSource();
  const f = item.fields;
  const map = mapEmbed(f.lat ?? '', f.lng ?? '');
  const form = f.form ? await source.form(f.form) : null;
  let meetings: Item[] = [];
  const meetingSection = sectionByPath('meetings');
  if (section.path === 'boards' && meetingSection) {
    meetings = (await source.list(meetingSection, { upcoming: false })).filter((m) => m.terms.includes(item.title)).slice(0, 5);
  }
  const goal = Number(f.goal ?? 0);
  const pct = progress(goal, Number(f.raised ?? 0));
  return (
    <>
      {goal > 0 && (
        <div className="gov-progress">
          <progress max={100} value={pct} aria-label={t(lang, 'raised')}>{pct}%</progress>
          <p>{t(lang, 'raisedOf', `$${Number(f.raised ?? 0).toLocaleString('en-US')} / $${goal.toLocaleString('en-US')} (${pct}%)`)}</p>
        </div>
      )}
      {section.path === 'give' && f.donate_url?.startsWith('https://') && (
        <p><a className="button" href={f.donate_url} rel="noopener">{t(lang, 'donate')}</a></p>
      )}
      {map && (
        <figure className="map">
          <iframe title={t(lang, 'mapOf', item.title)} src={map.embed} loading="lazy" width="100%" height="320" style={{ border: 0 }} />
          <figcaption><a href={map.link}>{t(lang, 'openMap')}</a></figcaption>
        </figure>
      )}
      {form && (
        <section className="block-form" aria-labelledby="h-form">
          <h2 id="h-form">{form.title || t(lang, 'form')}</h2>
          <CmsForm def={form} lang={lang} />
        </section>
      )}
      {meetings.length > 0 && meetingSection && (
        <section aria-labelledby="h-meetings">
          <h2 id="h-meetings">{t(lang, 'recentMeetings')}</h2>
          <ItemList items={meetings} section={meetingSection} />
        </section>
      )}
      {CALENDAR.includes(section.path) && f.start && (
        <p><Link href={`/${section.path}/${encodeURIComponent(item.slug)}/event.ics`} prefetch={false}>{t(lang, 'addToCalendar')}</Link></p>
      )}
      <nav className="gov-share" aria-label={t(lang, 'share')}>
        <p className="gov-share-title">{t(lang, 'share')}</p>
        <ul>{shareLinks(url, item.title).map((l) => <li key={l.name}><a href={l.url} rel="noopener">{l.name}</a></li>)}</ul>
      </nav>
    </>
  );
}
