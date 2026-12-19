import { supabase } from '@/lib/supabaseClient';
import { NextResponse } from 'next/server';
import { getPublicBaseUrl } from '@/lib/utils';
import { isElectronicsProduct, isStorefrontProductVisible } from '@/lib/productVisibility';

export const dynamic = 'force-dynamic';

interface Product {
  id: number;
  name: string;
  description: string | null;
  image_url: string;
  stock: number;
  price: number;
  brand?: string | null;
  category?: string | null;
  sub_category?: string | null;
  status?: string | null;
  hide_product?: boolean | null;
  is_available_now?: boolean | null;
}

function escapeXml(value: string | number): string {
  return String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const baseUrl = getPublicBaseUrl();

  let products: Product[] = [];
  if (supabase) {
    const { data } = await supabase
        .from('products')
          .select('id, name, description, image_url, stock, price, brand, category, sub_category, status, hide_product, is_available_now');
    products = (data || []).filter(product => isStorefrontProductVisible(product) && isElectronicsProduct(product)) as Product[];
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>Apex Markets | Electronics in Kenya</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>Shop electronics from Apex Markets in Kenya, with delivery across Nairobi and beyond.</description>
    ${products?.map(product => `
    <item>
      <g:id>${escapeXml(product.id)}</g:id>
      <g:title>${escapeXml(product.name)}</g:title>
      <g:description>${escapeXml(product.description?.replace(/<[^>]*>?/gm, '') || `Electronics from Apex Markets: ${product.name}`)}</g:description>
      <g:link>${escapeXml(`${baseUrl}/shop/${product.id}`)}</g:link>
      <g:image_link>${escapeXml(product.image_url)}</g:image_link>
      <g:condition>new</g:condition>
      <g:availability>${product.stock > 0 ? 'in_stock' : 'out_of_stock'}</g:availability>
      <g:price>${escapeXml(`${product.price} KES`)}</g:price>
      <g:brand>${escapeXml(product.brand || 'Apex Markets')}</g:brand>
    </item>`).join('')}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml',
    },
  });
}
