import Link from 'next/link';
import { siteConfig } from '@/lib/config';
import { t } from '@/lib/i18n';
import { i18n } from '@/lib/lang';
import { Newsletter } from './Newsletter';

export async function SiteFooter({ name }: { name: string }) {
  const { lang, lp } = await i18n();
  const newsletter = siteConfig().newsletter;
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div>
          <strong>{name}</strong>
          <p>City Hall, 100 Main Street</p>
        </div>
        <ul className="list" style={{ borderTop: 0 }}>
          <li style={{ border: 0, padding: 0 }}><Link href={lp('/search')}>{t(lang, 'search')}</Link></li>
          <li style={{ border: 0, padding: 0 }}><Link href={lp('/accessibility')}>{t(lang, 'accessibility')}</Link></li>
          <li style={{ border: 0, padding: 0 }}><Link href="/designs">{t(lang, 'designs')}</Link></li>
        </ul>
        {newsletter && <Newsletter lang={lang} />}
      </div>
    </footer>
  );
}
