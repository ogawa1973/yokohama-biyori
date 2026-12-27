import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = (site?.toString() || 'https://yokohama-biyori.com').replace(/\/$/, '');
  const articles = await getCollection('articles');

  const staticPaths = [
    '/',
    '/expo-2027',
    '/events',
    '/news',
    '/moving',
    '/education',
    '/spot',
    '/stay',
    '/culture',
    '/guides',
    '/mylist',
    '/privacy',
    '/contact',
  ];

  const urls = [
    ...staticPaths.map((p) => `${baseUrl}${p}`),
    ...articles.map((a) => `${baseUrl}/articles/${a.id}`),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
