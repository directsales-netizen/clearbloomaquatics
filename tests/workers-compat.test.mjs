import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getRequestIp } from '../src/lib/admin/visitorIntel.ts';

test('ip: cf-connecting-ip wins over a client-supplied x-forwarded-for', () => {
  const headers = new Headers({ 'cf-connecting-ip': '203.0.113.7', 'x-forwarded-for': '1.2.3.4, 203.0.113.7' });
  assert.equal(getRequestIp(headers), '203.0.113.7');
});

test('ip: falls back to the first x-forwarded-for hop, then x-real-ip, then null', () => {
  assert.equal(getRequestIp(new Headers({ 'x-forwarded-for': ' 198.51.100.4 , 10.0.0.1' })), '198.51.100.4');
  assert.equal(getRequestIp(new Headers({ 'x-real-ip': '192.0.2.9' })), '192.0.2.9');
  assert.equal(getRequestIp(new Headers()), null);
  assert.equal(getRequestIp(new Headers({ 'cf-connecting-ip': '   ' })), null);
});

test('wrangler draft names the future ClearBloom host and keeps live checkout off', () => {
  const wrangler = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
  assert.match(wrangler, /clearbloom-aquatics/);
  assert.match(wrangler, /clearbloom\.premiumtechnoir\.org/);
  assert.match(wrangler, /STRIPE_LIVE_CHECKOUT_ENABLED/);
  assert.equal(wrangler.includes('sk_live_'), false);
  assert.equal(wrangler.includes('sk_test_'), false);
});
