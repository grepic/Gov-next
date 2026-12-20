import { Home } from '@/components/Home';
import { siteConfig } from '@/lib/config';

export const revalidate = 300;

export default function HomePage() {
  const config = siteConfig();
  return <Home theme={config.theme} name={config.name} tagline={config.tagline} sections={config.sections} />;
}
