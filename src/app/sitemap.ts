import type { MetadataRoute } from 'next';
import { siteOrigin } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/explore', '/about', '/privacy'].map((path) => ({ url: new URL(path, siteOrigin).href }));
}
