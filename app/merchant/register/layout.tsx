import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Become an Apex Markets Partner',
  description: 'Apply to list electronics and accessories with Apex Markets.'
};

export default function MerchantRegistrationRouteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
