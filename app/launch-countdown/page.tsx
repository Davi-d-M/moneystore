import type { Metadata } from 'next';
import PublicLaunchScreen from '@/components/launch/PublicLaunchScreen';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Apex Markets is opening soon',
  description: 'The Apex Markets electronics storefront will be available when the launch countdown ends.',
  robots: { index: false, follow: false }
};

export default function LaunchCountdownPage() {
  return <PublicLaunchScreen />;
}
