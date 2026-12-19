export const ELECTRONICS_PRODUCT_CATEGORIES = [
  { id: 'phones', label: 'Phones' },
  { id: 'laptops', label: 'Laptops & Computers' },
  { id: 'tablets', label: 'Tablets' },
  { id: 'tv-audio', label: 'TV & Audio' },
  { id: 'gaming', label: 'Gaming' },
  { id: 'cameras', label: 'Cameras' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'smart-home', label: 'Smart Home' },
  { id: 'computer-components', label: 'Computer Components' },
  { id: 'networking', label: 'Networking' },
] as const;

export function getAdminProductCategoryOptions() {
  return ELECTRONICS_PRODUCT_CATEGORIES.map(category => ({ ...category }));
}

export function isElectronicsProductCategory(category: string | null | undefined): boolean {
  if (!category) return false;
  return ELECTRONICS_PRODUCT_CATEGORIES.some(({ id }) =>
    id === category.trim().toLowerCase()
  );
}
