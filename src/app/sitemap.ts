import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/shop', '/search'].map((path) => ({
    url: absoluteUrl(path),
    changeFrequency: path === '/shop' ? 'daily' : 'weekly',
    priority: path === '/' ? 1 : 0.8,
  }));
}
