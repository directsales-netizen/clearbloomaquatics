import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveStore, isStoreId } from '../src/types/store.ts';
import { productBelongsToStore, orderBelongsToStore, cartStorageKey } from '../src/lib/stores.ts';
import { CLEARBLOOM_SAMPLE_PRODUCTS } from '../src/lib/clearbloom/catalog.ts';
import { validateFulfillment } from '../src/lib/clearbloom/fulfillment.ts';

test('store tag: this standalone site resolves every row to ClearBloom', () => {
  assert.equal(resolveStore(undefined), 'clearbloom');
  assert.equal(resolveStore(null), 'clearbloom');
  assert.equal(resolveStore('clearbloom'), 'clearbloom');
  assert.equal(resolveStore('other'), 'clearbloom');
  assert.equal(isStoreId('clearbloom'), true);
  assert.equal(isStoreId('aquarium'), false);
});

test('store tag: products, orders, and cart stay on ClearBloom', () => {
  assert.equal(productBelongsToStore({}, 'clearbloom'), true);
  assert.equal(productBelongsToStore({ store: 'clearbloom' }, 'clearbloom'), true);
  assert.equal(orderBelongsToStore({ store: 'clearbloom' }, 'all'), true);
  assert.equal(orderBelongsToStore({}, 'clearbloom'), true);
  assert.equal(cartStorageKey('clearbloom'), 'cb_cart');
});

test('store tag: seeded ClearBloom products are tagged, sampled, and unpriced', () => {
  assert.ok(CLEARBLOOM_SAMPLE_PRODUCTS.length >= 6);
  for (const product of CLEARBLOOM_SAMPLE_PRODUCTS) {
    assert.equal(product.store, 'clearbloom');
    assert.equal(product.sample, true);
    assert.equal(product.price, 0);
    assert.match(product.title, /SAMPLE/);
    assert.ok(['Plants', 'Fish', 'Decorations'].includes(product.category));
  }
  const guppy = CLEARBLOOM_SAMPLE_PRODUCTS.find((product) => product.id === 'cb-fish-guppy-male');
  assert.ok(guppy);
  assert.equal(guppy.imageUrl, '/clearbloom/guppy-tank-real.jpg');
  assert.equal(guppy.liveAnimal, true);
});

test('store tag: ClearBloom checkout requires a fulfillment choice', () => {
  const missing = validateFulfillment({ store: 'clearbloom', containsLiveFish: false, zip: '33010' });
  assert.equal(missing.ok, false);

  const liveShip = validateFulfillment({
    store: 'clearbloom',
    fulfillmentType: 'shipping',
    shippingOption: 'standard',
    containsLiveFish: true,
    zip: '32801',
  });
  assert.equal(liveShip.ok, false);

  const liveOk = validateFulfillment({
    store: 'clearbloom',
    fulfillmentType: 'shipping',
    shippingOption: 'live-overnight',
    containsLiveFish: true,
    zip: '32801',
  });
  assert.equal(liveOk.ok, true);
});
