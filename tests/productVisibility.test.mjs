import test from 'node:test';
import assert from 'node:assert/strict';
import { ELECTRONICS_PRODUCT_CATEGORIES } from '../lib/productCategories.ts';
import { isElectronicsProduct } from '../lib/productVisibility.ts';

test('recognizes every configured electronics category', () => {
  for (const { id } of ELECTRONICS_PRODUCT_CATEGORIES) {
    assert.equal(isElectronicsProduct({ category: id }), true, `${id} should be visible`);
  }
});

test('rejects legacy drink and food inventory, including products in electronics categories', () => {
  assert.equal(isElectronicsProduct({ name: 'Premium Wine', category: 'wine' }), false);
  assert.equal(isElectronicsProduct({ name: 'Candy', category: 'accessories' }), false);
  assert.equal(isElectronicsProduct({ name: 'Bluetooth speaker', category: 'wine' }), false);
});

test('recognizes electronic products by product name when category is missing', () => {
  assert.equal(isElectronicsProduct({ name: 'Bluetooth speaker' }), true);
  assert.equal(isElectronicsProduct({ name: 'Party speaker', category: 'tv-audio' }), true);
});

test('recognizes common phone and device accessories without a configured category', () => {
  for (const name of [
    'Wired earphones',
    'USB-C fast charger',
    'Tempered glass screen protector',
    'Protective phone case',
    'USB charging cable'
  ]) {
    assert.equal(isElectronicsProduct({ name }), true, `${name} should be visible`);
  }
});
