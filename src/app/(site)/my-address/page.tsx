import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { currentLang, localSource } from '@/lib/lang';
import { pageMeta } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('/my-address', t(await currentLang(), 'lookup.title'));
}

type Props = { searchParams: Promise<{ address?: string }> };

/** "What's my trash day and district?": answers for a street address from the address lookup zones. */
export default async function MyAddressPage({ searchParams }: Props) {
  const lang = await currentLang();
  const address = String((await searchParams).address ?? '').trim().slice(0, 120);
  const results = address ? await (await localSource()).lookup(address).catch(() => []) : [];
  return (
    <div className="wrap" style={{ paddingBottom: '3rem' }}>
      <header className="page-head">
        <h1>{t(lang, 'lookup.title')}</h1>
        <p className="lead">{t(lang, 'lookup.intro')}</p>
      </header>
      <form method="get" className="cms-form" role="search">
        <div className="form-field">
          <label htmlFor="address">{t(lang, 'lookup.label')}</label>
          <input id="address" name="address" defaultValue={address} autoComplete="street-address" placeholder="123 Main St" />
        </div>
        <button className="button" type="submit">{t(lang, 'lookup.button')}</button>
      </form>
      {address && !results.length && <p className="field-error" role="alert">{t(lang, 'lookup.none')}</p>}
      {results.length > 0 && (
        <div className="request-result" role="status">
          {results.map((r) => (
            <dl key={r.zone}>
              {Object.entries(r.answers).map(([k, a]) => (
                <div key={k}><dt>{t(lang, `field.${k}`) !== `field.${k}` && lang !== 'en' ? t(lang, `field.${k}`) : a.label}</dt><dd>{a.value}</dd></div>
              ))}
            </dl>
          ))}
        </div>
      )}
    </div>
  );
}
