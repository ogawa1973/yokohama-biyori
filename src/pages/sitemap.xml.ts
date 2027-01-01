import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

function toIsoDate(raw?: string): string | null {
  if (!raw) return null;
  const m = raw.trim().match(/^(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})$/);
  if (!m) return null;
  return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
}

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = (site?.toString() || 'https://yokohama-biyori.com').replace(/\/$/, '');
  const articles = await getCollection('articles');

  const articleDates = articles
    .map((a) => toIsoDate(a.data.sourceInfo?.lastChecked || a.data.date))
    .filter((d): d is string => Boolean(d))
    .sort()
    .reverse();
  const latestDate = articleDates[0] || '2026-12-27';

  const staticPaths = [
    '/',
    '/expo-2027/',
    '/events/',
    '/news/',
    '/spot/',
    '/moving/',
    '/education/',
    '/history/',
    '/entertainment/',
    '/sports/',
    '/guides/',
    '/emergency/',
    '/quiz/',
    '/writers/',
    '/ads/',
  ];

  const entries = [
    ...staticPaths.map((p) => ({ loc: `${baseUrl}${p}`, lastmod: latestDate })),
    ...articles.map((a) => ({
      loc: `${baseUrl}/articles/${a.id}/`,
      lastmod: toIsoDate(a.data.sourceInfo?.lastChecked || a.data.date) || latestDate,
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => `  <url><loc>${e.loc}</loc><lastmod>${e.lastmod}</lastmod></url>`).join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
