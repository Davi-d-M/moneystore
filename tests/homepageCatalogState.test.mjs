import test from 'node:test';
import assert from 'node:assert/strict';
import { getHomepageCatalogState } from '../components/home/catalogState.ts';

test('marks a missing Supabase connection as unconfigured instead of a database error', () => {
  assert.deepEqual(getHomepageCatalogState(false), { status: 'unconfigured' });
});

test('preserves database errors for an explicit catalog error state', () => {
  assert.deepEqual(
    getHomepageCatalogState(true, 'products table is unavailable'),
    { status: 'error', message: 'products table is unavailable' }
  );
});

test('marks a configured catalog without errors as ready, including an empty catalog', () => {
  assert.deepEqual(getHomepageCatalogState(true), { status: 'ready' });
});
