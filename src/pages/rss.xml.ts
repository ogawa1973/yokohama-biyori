import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import fs from 'node:fs';
import path from 'node:path';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toIsoDate(raw?: string): string {
  if (!raw) return '2026-12-27';
  const m = raw.trim().match(/^(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})$/);
  if (!m) return '2026-12-27';
  return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
}

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = (site?.toString() || 'https://yokohama-biyori.com').replace(/\/$/, '');
  const articles = await getCollection('articles');

  const sorted = [...articles].sort((a, b) => {
    const da = toIsoDate(a.data.date);
    const db = toIsoDate(b.data.date);
    if (da !== db) return db.localeCompare(da);
    return (a.data.order ?? 999) - (b.data.order ?? 999);
  });

  const latestIso = sorted[0] ? toIsoDate(sorted[0].data.date) : '2026-12-27';
  const lastBuildDate = new Date(`${latestIso}T09:00:00+09:00`).toUTCString();

  const itemsXml = sorted
    .map((entry) => {
      const link = `${baseUrl}/articles/${entry.id}/`;
      const isoDate = toIsoDate(entry.data.date);
      const pubDate = new Date(`${isoDate}T09:00:00+09:00`).toUTCString();
      const imageUrl = new URL(entry.data.image, baseUrl).toString();
      const relImagePath = entry.data.image.replace(/^\/+/, '');
      const absImagePath = path.resolve(process.cwd(), 'public', relImagePath);
      const byteLength = fs.existsSync(absImagePath) ? fs.statSync(absImagePath).size : 0;
      const mimeType = entry.data.image.toLowerCase().endsWith('.svg')
        ? 'image/svg+xml'
        : entry.data.image.toLowerCase().endsWith('.png')
          ? 'image/png'
          : 'image/jpeg';

      return `  <item>
    <title>${escapeXml(entry.data.title)}</title>
    <link>${escapeXml(link)}</link>
    <guid isPermaLink="true">${escapeXml(link)}</guid>
    <pubDate>${pubDate}</pubDate>
    <category>${escapeXml(entry.data.categoryLabel)}</category>
    <description>${escapeXml(entry.data.excerpt)}</description>
    <enclosure url="${escapeXml(imageUrl)}" length="${byteLength}" type="${mimeType}" />
    <media:content url="${escapeXml(imageUrl)}" medium="image" />
  </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
<channel>
  <title>横浜日和｜横浜の暮らし・おでかけ・イベントWEBマガジン</title>
  <link>${escapeXml(baseUrl)}/</link>
  <description>横浜全域のおでかけ・イベント・エンタメ・スポーツ観戦・暮らし・教育・歴史・GREEN×EXPO 2027情報を発信する地域WEBマガジン「横浜日和」の最新記事フィード。</description>
  <language>ja</language>
  <lastBuildDate>${lastBuildDate}</lastBuildDate>
  <atom:link href="${escapeXml(baseUrl)}/rss.xml" rel="self" type="application/rss+xml" />
${itemsXml}
</channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
};
