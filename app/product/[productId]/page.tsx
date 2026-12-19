import { redirect } from 'next/navigation';

type Props = {
  params: Promise<{ productId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ProductAliasPage({ params, searchParams }: Props) {
  const [{ productId }, query] = await Promise.all([params, searchParams]);
  const forwardedQuery = new URLSearchParams(
    Object.entries(query).flatMap(([key, value]) => {
      if (typeof value === 'string') return [[key, value]];
      return Array.isArray(value) ? value.map(entry => [key, entry]) : [];
    })
  ).toString();

  redirect(`/shop/${encodeURIComponent(productId)}${forwardedQuery ? `?${forwardedQuery}` : ''}`);
}
