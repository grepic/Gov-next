import type { Theme } from '@/lib/config';
import { createSource } from '@/lib/source';
import type { Section } from '@/lib/types';
import { AlertBar } from './AlertBar';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

/** Header, alerts and footer around a page, in one design. */
export async function Frame({ theme, name, sections, children, before }: {
  theme: Theme; name: string; sections: Section[]; children: React.ReactNode; before?: React.ReactNode;
}) {
  const alerts = await createSource().alerts();
  return (
    <div className="theme-root" data-theme={theme}>
      <a className="skip-link" href="#main">Skip to main content</a>
      {before}
      <AlertBar alerts={alerts} />
      <SiteHeader name={name} theme={theme} sections={sections} />
      <main id="main" tabIndex={-1}>{children}</main>
      <SiteFooter name={name} />
    </div>
  );
}
