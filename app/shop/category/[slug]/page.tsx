import { supabase } from '@/lib/supabaseClient';
import { Product } from '@/types/product';
import CategoryCatalog from './CategoryCatalog';
import { isElectronicsProduct, isStorefrontProductVisible } from '@/lib/productVisibility';
import { ELECTRONICS_PRODUCT_CATEGORIES } from '@/lib/productCategories';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug = '' } = await params;
  const categorySlug = slug.toLowerCase();

  let products: Product[] = [];
  let fetchError: string | null = null;

  if (!supabase) {
    fetchError = 'Product catalogue is not configured.';
  } else if (categorySlug) {
    try {
      let query = supabase.from('products').select('*');

      if (categorySlug === 'new-arrivals') {
        query = query.or('is_new.eq.true,is_featured.eq.true');
      } else if (categorySlug === 'sale') {
        query = query.or('is_on_offer.eq.true,old_price.not.is.null,category.eq.sale,category.eq.deals');
      } else if (categorySlug === 'featured') {
        query = query.eq('is_featured', true);
      } else {
        const category = ELECTRONICS_PRODUCT_CATEGORIES.find(({ id }) => id === categorySlug);
        if (!category) {
          products = [];
          return <CategoryCatalog title="Electronics" products={products} error={null} />;
        }
        query = query.ilike('category', category.id);
      }

      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) {
        console.error('Could not load category catalogue:', error);
        fetchError = 'Could not load products. Please try again later.';
      } else {
        products = ((data || []) as Product[]).filter(product =>
          isStorefrontProductVisible(product)
          && isElectronicsProduct(product)
        );
      }
    } catch (error) {
      console.error('Could not load category catalogue:', error);
      fetchError = 'Could not load products. Please try again later.';
    }
  }

  const displayTitle = categorySlug
    ? categorySlug.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
    : 'Electronics';

  return <CategoryCatalog title={displayTitle} products={products} error={fetchError} />;
}
