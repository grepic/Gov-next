import type { Metadata } from 'next';
import { siteConfig } from '@/lib/config';

export const metadata: Metadata = { title: 'Accessibility' };

export default function AccessibilityPage() {
  const { name } = siteConfig();
  return (
    <div className="wrap body-html" style={{ paddingBottom: '3rem' }}>
      <header className="page-head"><h1>Accessibility</h1></header>
      <p>{name} wants everyone to be able to use this website. We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.1 at level AA.</p>
      <p>Pages work without JavaScript, can be used with a keyboard and screen reader, and keep their meaning when text is enlarged to 200%.</p>
      <p>If something on this site is hard to use, please contact us and tell us the page address and the problem. We will reply and offer the information in another format.</p>
    </div>
  );
}
