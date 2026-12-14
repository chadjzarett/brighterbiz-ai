import type { MetadataRoute } from 'next';
import { CALCULATOR_PATH, SITE_URL } from '@/lib/calculator-content';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: SITE_URL, lastModified, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}${CALCULATOR_PATH}`, lastModified, changeFrequency: 'monthly', priority: 0.9 },
  ];
}
