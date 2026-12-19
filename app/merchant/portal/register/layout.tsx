import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Apex Markets Seller Account',
  description: 'Create an account to apply to sell electronics with Apex Markets.'
};

export default function MarketSellerRegistrationLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
