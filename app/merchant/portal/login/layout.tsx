import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Apex Markets Partner Sign In',
  description: 'Sign in to your Apex Markets electronics seller account.'
};

export default function MarketSellerLoginLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
