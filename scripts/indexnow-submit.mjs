import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const HOST = 'yokohama-biyori.com';
const KEY = 'cf1ffe242631daf4e7c0c0e59904d291';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

/**
 * Map a changed repository file path to its public URL on yokohama-biyori.com.
 */
function mapFileToUrl(filePath) {
  const normalized = filePath.replace(/\\/g, '/').trim();
  const articleMatch = normalized.match(/^src\/content\/articles\/([^/]+)\.md$/);
  if (articleMatch) {
    return `https://${HOST}/articles/${articleMatch[1]}/`;
  }
  if (normalized === 'src/pages/index.astro') {
    return `https://${HOST}/`;
  }
  const pageMatch = normalized.match(/^src\/pages\/([^/]+)\/index\.astro$/);
  if (pageMatch) {
    return `https://${HOST}/${pageMatch[1]}/`;
  }
  return null;
}

function getChangedFiles() {
  const raw = execSync('git diff --name-only HEAD~1 HEAD', { encoding: 'utf8' });
  return raw.split(/\r?\n/).filter(Boolean);
}

async function waitForKeyReady(maxWaitMs = 120000) {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    try {
      const res = await fetch(KEY_LOCATION);
      if (res.ok) {
        const text = (await res.text()).trim();
        if (text === KEY) return true;
      }
    } catch {
      // ignore transient network errors while Cloudflare Pages deploys
    }
    await new Promise((r) => setTimeout(r, 10000));
  }
  return false;
}

function getAllUrls() {
  const urls = new Set([
    `https://${HOST}/`,
    `https://${HOST}/expo-2027/`,
    `https://${HOST}/news/`,
    `https://${HOST}/spot/`,
    `https://${HOST}/events/`,
    `https://${HOST}/entertainment/`,
    `https://${HOST}/sports/`,
    `https://${HOST}/moving/`,
    `https://${HOST}/education/`,
    `https://${HOST}/history/`,
    `https://${HOST}/emergency/`,
    `https://${HOST}/guides/`,
  ]);
  const articlesDir = path.join(process.cwd(), 'src', 'content', 'articles');
  for (const file of fs.readdirSync(articlesDir)) {
    if (file.endsWith('.md')) {
      const slug = file.slice(0, -3);
      urls.add(`https://${HOST}/articles/${slug}/`);
    }
  }
  return urls;
}

async function main() {
  const isAll = process.argv.includes('--all');
  const urls = isAll ? getAllUrls() : new Set();

  if (!isAll) {
    const files = getChangedFiles();
    for (const f of files) {
      const u = mapFileToUrl(f);
      if (u) urls.add(u);
    }

    if (urls.size === 0) {
      console.log('IndexNow: No article or page URLs changed in latest commit. Skipping.');
      return;
    }

    // Always include homepage when content updates
    urls.add(`https://${HOST}/`);
  }

  const ready = await waitForKeyReady();
  if (!ready) {
    console.warn(`IndexNow: Key file ${KEY_LOCATION} not yet reachable; submitting anyway.`);
  }

  const urlList = Array.from(urls).slice(0, 10000);
  console.log('IndexNow submitting URLs:', urlList);

  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList,
    }),
  });

  const body = await response.text();
  console.log(`IndexNow response: HTTP ${response.status} ${response.statusText}`, body);
  if (!response.ok) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('IndexNow error:', err);
  process.exit(1);
});
