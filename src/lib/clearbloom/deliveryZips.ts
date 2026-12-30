/**
 * Local delivery ZIP allow-list for ClearBloom Aquatics.
 *
 * The built-in list covers South Florida: Miami-Dade, Broward, and Palm Beach.
 * Override it with CLEARBLOOM_LOCAL_DELIVERY_ZIPS (comma-separated 5-digit ZIPs).
 * Names only — no secrets.
 */

function zipRange(start: number, end: number): string[] {
  const zips: string[] = [];
  for (let value = start; value <= end; value += 1) {
    zips.push(String(value).padStart(5, '0'));
  }
  return zips;
}

function uniqueZips(groups: string[][]): string[] {
  return [...new Set(groups.flat())].sort();
}

/** Miami-Dade, Broward, and Palm Beach ZIP codes used for local delivery. */
export const DEFAULT_LOCAL_DELIVERY_ZIPS: readonly string[] = uniqueZips([
  // Miami-Dade
  zipRange(33010, 33018),
  zipRange(33030, 33035),
  ['33039'],
  zipRange(33054, 33056),
  zipRange(33101, 33199),
  zipRange(33231, 33299),
  // Broward
  ['33004', '33008', '33009'],
  zipRange(33019, 33029),
  zipRange(33060, 33069),
  ['33071', '33073', '33076'],
  zipRange(33301, 33399),
  // Palm Beach
  zipRange(33401, 33499),
]);

const ZIP_PATTERN = /^\d{5}$/;

export function normalizeZip(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const digits = raw.trim().slice(0, 5);
  return ZIP_PATTERN.test(digits) ? digits : null;
}

export function parseZipList(raw: string | undefined | null): string[] {
  if (!raw?.trim()) return [];
  const seen = new Set<string>();
  for (const part of raw.split(/[,\s]+/)) {
    const zip = normalizeZip(part);
    if (zip) seen.add(zip);
  }
  return [...seen];
}

export function getLocalDeliveryZips(envValue: string | undefined = process.env.CLEARBLOOM_LOCAL_DELIVERY_ZIPS): string[] {
  const configured = parseZipList(envValue);
  return configured.length > 0 ? configured : [...DEFAULT_LOCAL_DELIVERY_ZIPS];
}

export function isLocalDeliveryZip(
  zip: string | undefined | null,
  allowed: readonly string[] = getLocalDeliveryZips()
): boolean {
  const normalized = normalizeZip(zip);
  if (!normalized) return false;
  return allowed.includes(normalized);
}

export type LocalDeliveryCheck =
  | { ok: true; zip: string }
  | { ok: false; error: string };

export function validateLocalDeliveryZip(
  zip: string | undefined | null,
  allowed: readonly string[] = getLocalDeliveryZips()
): LocalDeliveryCheck {
  const normalized = normalizeZip(zip);
  if (!normalized) {
    return { ok: false, error: 'Enter a 5-digit ZIP code for local delivery.' };
  }
  if (!allowed.includes(normalized)) {
    return {
      ok: false,
      error: 'Local delivery is only available for South Florida ZIP codes in Miami-Dade, Broward, and Palm Beach. Choose shipping or use a listed ZIP.',
    };
  }
  return { ok: true, zip: normalized };
}
