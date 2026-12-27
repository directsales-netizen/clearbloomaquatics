export type StoreId = 'clearbloom';

export const STORE_IDS: StoreId[] = ['clearbloom'];

export const STORE_LABELS: Record<StoreId, string> = {
  clearbloom: 'ClearBloom Aquatics',
};

export function isStoreId(value: unknown): value is StoreId {
  return value === 'clearbloom';
}

/** This standalone site only sells ClearBloom catalog rows. */
export function resolveStore(value: unknown): StoreId {
  void value;
  return 'clearbloom';
}
