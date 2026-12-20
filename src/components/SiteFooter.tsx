import Link from 'next/link';

export function SiteFooter({ name }: { name: string }) {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div>
          <strong>{name}</strong>
          <p>City Hall, 100 Main Street</p>
        </div>
        <ul className="list" style={{ borderTop: 0 }}>
          <li style={{ border: 0, padding: 0 }}><Link href="/search">Search</Link></li>
          <li style={{ border: 0, padding: 0 }}><Link href="/accessibility">Accessibility</Link></li>
          <li style={{ border: 0, padding: 0 }}><Link href="/designs">Designs</Link></li>
        </ul>
      </div>
    </footer>
  );
}
