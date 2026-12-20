import Link from 'next/link';
import { siteConfig } from '@/lib/config';

export default function NotFound() {
  const { theme } = siteConfig();
  return (
    <div className="theme-root" data-theme={theme}>
      <main id="main" className="wrap" style={{ padding: '4rem 0' }}>
        <h1>Page not found</h1>
        <p>The page may have moved. Try the <Link href="/search">search</Link> or go to the <Link href="/">home page</Link>.</p>
      </main>
    </div>
  );
}
