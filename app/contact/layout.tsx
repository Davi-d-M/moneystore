import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '24/7 Customer Care',
  description: 'Contact Apex Markets for help with electronics, orders, delivery, returns, and warranty questions.',
  alternates: { canonical: '/contact' },
  openGraph: {
    title: 'Contact Apex Markets | Customer Support',
    description: 'Get help with electronics, orders, delivery, returns, and warranty questions from Apex Markets.',
    url: '/contact',
    type: 'website',
  },
};

export default function ContactLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
