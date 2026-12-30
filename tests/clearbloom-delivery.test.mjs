import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_LOCAL_DELIVERY_ZIPS,
  getLocalDeliveryZips,
  isLocalDeliveryZip,
  normalizeZip,
  parseZipList,
  validateLocalDeliveryZip,
} from '../src/lib/clearbloom/deliveryZips.ts';
import { validateFulfillment } from '../src/lib/clearbloom/fulfillment.ts';
import {
  DEFAULT_LOCAL_DELIVERY_FEE,
  deliveryFeeForFulfillment,
  getLocalDeliveryFee,
  payableTotal,
} from '../src/lib/clearbloom/deliveryFee.ts';

test('delivery ZIP: normalizes 5-digit and ZIP+4 values', () => {
  assert.equal(normalizeZip('33010'), '33010');
  assert.equal(normalizeZip(' 33130-1234 '), '33130');
  assert.equal(normalizeZip('3301'), null);
  assert.equal(normalizeZip('abcde'), null);
});

test('delivery ZIP: default list includes South Florida counties', () => {
  assert.equal(isLocalDeliveryZip('33010', DEFAULT_LOCAL_DELIVERY_ZIPS), true);
  assert.equal(isLocalDeliveryZip('33130', DEFAULT_LOCAL_DELIVERY_ZIPS), true);
  assert.equal(isLocalDeliveryZip('33301', DEFAULT_LOCAL_DELIVERY_ZIPS), true);
  assert.equal(isLocalDeliveryZip('33401', DEFAULT_LOCAL_DELIVERY_ZIPS), true);
  assert.equal(isLocalDeliveryZip('33001', DEFAULT_LOCAL_DELIVERY_ZIPS), false);
  assert.equal(isLocalDeliveryZip('32801', DEFAULT_LOCAL_DELIVERY_ZIPS), false);
  assert.equal(isLocalDeliveryZip('78701', DEFAULT_LOCAL_DELIVERY_ZIPS), false);
});

test('delivery ZIP: env override replaces the default list', () => {
  const allowed = getLocalDeliveryZips('33012, 33101, not-a-zip');
  assert.deepEqual(allowed, ['33012', '33101']);
  assert.equal(isLocalDeliveryZip('33012', allowed), true);
  assert.equal(isLocalDeliveryZip('33010', allowed), false);
  assert.deepEqual(parseZipList(''), []);
});

test('delivery ZIP: local delivery validation rejects out-of-area ZIPs', () => {
  const ok = validateLocalDeliveryZip('33010', DEFAULT_LOCAL_DELIVERY_ZIPS);
  assert.equal(ok.ok, true);

  const bad = validateLocalDeliveryZip('32801', DEFAULT_LOCAL_DELIVERY_ZIPS);
  assert.equal(bad.ok, false);

  const fulfillment = validateFulfillment({
    store: 'clearbloom',
    fulfillmentType: 'local_delivery',
    zip: '32801',
    containsLiveFish: false,
  });
  assert.equal(fulfillment.ok, false);

  const localOk = validateFulfillment({
    store: 'clearbloom',
    fulfillmentType: 'local_delivery',
    zip: '33010',
    containsLiveFish: true,
  });
  assert.equal(localOk.ok, true);
});

test('delivery fee: local delivery uses the $10 starting courier rate', () => {
  assert.equal(DEFAULT_LOCAL_DELIVERY_FEE, 10);
  assert.equal(getLocalDeliveryFee(undefined), 10);
  assert.equal(getLocalDeliveryFee('12.5'), 12.5);
  assert.equal(getLocalDeliveryFee('nope'), 10);
  assert.equal(deliveryFeeForFulfillment('local_delivery', 10), 10);
  assert.equal(deliveryFeeForFulfillment('shipping', 10), 0);
  assert.equal(payableTotal(24.5, 10), 34.5);
});
