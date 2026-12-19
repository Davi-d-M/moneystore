import { isElectronicsProductCategory } from './productCategories.ts';

const unpublishedStatuses = new Set(['draft', 'hidden', 'inactive', 'archived', 'deleted']);
const excludedProductPattern = /\b(alcohol|beer|wine|whisk(?:y|e?y)?|vodka|gin|rum|tequila|brandy|liqueur|champagne|cognac|cocktail|snack|munch(?:ie)?s?|bite|souvenir|drink|beverage|food|confection|candy|barware)\b/i;
const electronicsPattern = /\b(electronics?|gadget|device|phone|mobile|smartphone|laptop|computer|desktop|tablet|tv|television|audio|speaker|headphones?|earphones?|earbuds?|accessories|accessory|chargers?|charging cables?|cables?|power adapters?|screen[ -]?protectors?|tempered glass|protective cases?|phone cases?|camera|gaming|console|printer|monitor|storage|memory|network(?:ing)?|router|wearable|smartwatch|appliance|power bank)\b/i;

export function isStorefrontProductVisible(product: object): boolean {
  if (
    ('hide_product' in product && product.hide_product === true) ||
    ('is_available_now' in product && product.is_available_now === false)
  ) return false;
  if (!('status' in product) || typeof product.status !== 'string') return true;
  return !unpublishedStatuses.has(product.status.trim().toLowerCase());
}

export function isElectronicsProduct(product: {
  name?: unknown;
  category?: unknown;
  sub_category?: unknown;
  brand?: unknown;
}): boolean {
  const name = typeof product.name === 'string' ? product.name : '';
  const category = typeof product.category === 'string' ? product.category : '';
  const subCategory = typeof product.sub_category === 'string' ? product.sub_category : '';
  const brand = typeof product.brand === 'string' ? product.brand : '';
  const categoryText = `${category} ${subCategory}`;
  const catalogText = `${name} ${categoryText} ${brand}`;

  return !excludedProductPattern.test(catalogText)
    && (isElectronicsProductCategory(category)
      || isElectronicsProductCategory(subCategory)
      || electronicsPattern.test(catalogText));
}

