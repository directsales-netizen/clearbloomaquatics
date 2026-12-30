/**
 * Canonical public origin, used for sitemap.xml, robots.txt, and canonical URLs.
 * Override per environment with NEXT_PUBLIC_SITE_URL; never ends with a slash.
 * The intended production host is the ClearBloom subdomain. This draft does not
 * deploy, create DNS, or attach that host.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://clearbloom.premiumtechnoir.org').replace(/\/+$/, '');

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}
