import PremiumOnboarding from '@/components/auth/PremiumOnboarding';
import { getSafeAuthReturnPath } from '@/lib/authReturnPath';

export const metadata = {
  title: 'Sign in',
  description: 'Sign in or create your Apex Markets account.',
};

export default async function AuthPage({
  searchParams
}: {
  searchParams: Promise<{ mode?: string | string[]; next?: string | string[] }>;
}) {
  const params = await searchParams;
  const mode = Array.isArray(params.mode) ? params.mode[0] : params.mode;
  const initialMode = mode === 'signup' ? 'signup' : 'signin';
  const returnTo = getSafeAuthReturnPath(params.next);

  return (
    <main className="min-h-screen bg-white selection:bg-primary/20">
      <PremiumOnboarding initialMode={initialMode} returnTo={returnTo} />
    </main>
  );
}
