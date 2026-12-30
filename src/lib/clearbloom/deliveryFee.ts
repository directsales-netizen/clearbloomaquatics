/**
 * Local delivery base fee for ClearBloom Aquatics.
 *
 * Default is $10.00, the published Uber Direct starting charge for 0–5 routed
 * miles. Longer courier trips can cost more and are confirmed before fulfillment.
 * Override with CLEARBLOOM_LOCAL_DELIVERY_FEE as a dollar amount. Names only — no secrets.
 */

export const DEFAULT_LOCAL_DELIVERY_FEE = 10;

export function parseDeliveryFee(raw: string | undefined | null): number | null {
  if (!raw?.trim()) return null;
  const value = Number(raw.trim());
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100) / 100;
}

export function getLocalDeliveryFee(
  envValue: string | undefined = process.env.CLEARBLOOM_LOCAL_DELIVERY_FEE
): number {
  return parseDeliveryFee(envValue) ?? DEFAULT_LOCAL_DELIVERY_FEE;
}

export function deliveryFeeForFulfillment(
  fulfillmentType: string | undefined,
  fee: number = getLocalDeliveryFee()
): number {
  return fulfillmentType === 'local_delivery' ? fee : 0;
}

export function payableTotal(itemSubtotal: number, deliveryFee: number): number {
  return Math.round((itemSubtotal + deliveryFee) * 100) / 100;
}

export function formatUsd(amount: number): string {
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}
