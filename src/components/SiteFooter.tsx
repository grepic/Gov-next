import Link from 'next/link';
import { siteConfig } from '@/lib/config';
import { t } from '@/lib/i18n';
import { i18n } from '@/lib/lang';
import { socialProfiles } from '@/lib/share';
import { Analytics } from './Analytics';
import { Newsletter } from './Newsletter';
import { TranslateButton } from './TranslateButton';
import { splitName } from './SiteHeader';

export async function SiteFooter({ name }: { name: string }) {
  const { lang, lp } = await i18n();
  const c = siteConfig();
  const newsletter = c.newsletter;
  const profiles = socialProfiles(c.social);
  const sections = c.sections;
  const pick = (paths: string[]) => paths.map((p) => sections.find((s) => s.path === p)).filter((s): s is NonNullable<typeof s> => !!s);
  const explore = pick(['services', 'events', 'news', 'places', 'sites', 'projects', 'facilities', 'programs']).slice(0, 5);
  const gov = pick(['departments', 'meetings', 'boards', 'documents', 'directory', 'jobs', 'bids']).slice(0, 5);
  const [kind, place] = splitName(name);
  return (
    <footer className="k-footer site-footer">
      <div className="k-wrap k-footer-grid">
        <div>
          <Link className="k-brand" href={lp('/')}>
            <span className="k-emblem" aria-hidden="true">{place.charAt(0)}</span>
            <span>{kind && <small>{kind}</small>}<strong>{place}</strong></span>
          </Link>
          <address>City Hall, 100 Main Street</address>
        </div>
        {explore.length > 0 && (
          <nav aria-labelledby="f-explore">
            <h2 id="f-explore">{t(lang, 'k.explore')}</h2>
            <ul>{explore.map((s) => <li key={s.path}><Link href={lp(`/${s.path}`)}>{t(lang, `section.${s.path}`)}</Link></li>)}</ul>
          </nav>
        )}
        {gov.length > 0 && (
          <nav aria-labelledby="f-gov">
            <h2 id="f-gov">{t(lang, 'k.government')}</h2>
            <ul>{gov.map((s) => <li key={s.path}><Link href={lp(`/${s.path}`)}>{t(lang, `section.${s.path}`)}</Link></li>)}</ul>
          </nav>
        )}
        <div>
          <h2>{t(lang, 'k.connect')}</h2>
          {newsletter && <Newsletter lang={lang} />}
          {profiles.length > 0 && (
            <nav className="gov-social" aria-label={t(lang, 'followUs')}>
              <ul>{profiles.map((p) => <li key={p.url}><a href={p.url} rel="noopener">{p.name}</a></li>)}</ul>
            </nav>
          )}
          {c.translate && <TranslateButton languages={c.translate} pageLanguage={lang} label={t(lang, 'translate')} note={t(lang, 'translateNote')} />}
        </div>
      </div>
      <div className="k-footer-bottom">
        <div className="k-wrap">
          <p>© {new Date().getFullYear()} {name}</p>
          <ul>
            <li><Link href={lp('/search')}>{t(lang, 'search')}</Link></li>
            <li><Link href={lp('/accessibility')}>{t(lang, 'accessibility')}</Link></li>
            <li><Link href="/designs">{t(lang, 'designs')}</Link></li>
          </ul>
        </div>
      </div>
      {c.gaId && <Analytics id={c.gaId} text={{ message: t(lang, 'cookieMessage'), accept: t(lang, 'accept'), decline: t(lang, 'decline') }} />}
    </footer>
  );
}
