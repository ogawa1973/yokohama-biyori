#!/usr/bin/env node
/**
 * Safe AI Pipeline Helper for Yokohama Biyori
 * Supports:
 *   1. fetch <slug> <url1> [url2...]   -> Fetches official HTML, extracts clean plain text into pipeline-runs/<slug>/source.txt
 *   2. validate-json <slug>            -> Validates pipeline-runs/<slug>/facts.json structure (requires sourceUrls, fetchedAt, facts; allows null for unverified fields)
 *   3. check-article <slug> <mdPath>   -> Verifies sourceInfo (lastChecked + sources), plain-text length (>= 2001), and no unverified placeholders
 *   4. log-hold <slug> <reason>        -> Records a held/error alert in pipeline-runs/alerts.log for human review
 */
import fs from 'node:fs';
import path from 'node:path';

const [, , cmd, slug, ...rest] = process.argv;
const rootDir = process.cwd();
const runDir = slug ? path.join(rootDir, 'pipeline-runs', slug) : path.join(rootDir, 'pipeline-runs');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function todayJst() {
  const now = new Date();
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const y = jst.getUTCFullYear();
  const m = String(jst.getUTCMonth() + 1).padStart(2, '0');
  const d = String(jst.getUTCDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

async function runFetch() {
  if (!slug || rest.length === 0) {
    console.error('Usage: node scripts/safe-ai-pipeline.mjs fetch <slug> <url1> [url2...]');
    process.exit(1);
  }
  ensureDir(runDir);
  const fetchedAt = todayJst();
  const chunks = [];
  const manifest = [];

  for (const url of rest) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'YokohamaBiyoriBot/1.0 (+https://yokohama-biyori.com)' },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const html = await res.text();
      const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const title = titleMatch ? stripHtml(titleMatch[1]) : url;
      const text = stripHtml(html).slice(0, 30000);
      chunks.push(`=== SOURCE: ${title} ===\nURL: ${url}\nFETCHED_AT: ${fetchedAt}\n\n${text}\n`);
      manifest.push({ label: title, url, status: 'ok', length: text.length });
    } catch (err) {
      manifest.push({ label: url, url, status: 'error', error: String(err.message || err) });
    }
  }

  const sourcePath = path.join(runDir, 'source.txt');
  const metaPath = path.join(runDir, 'source-meta.json');
  fs.writeFileSync(sourcePath, chunks.join('\n\n'), 'utf8');
  fs.writeFileSync(metaPath, JSON.stringify({ slug, fetchedAt, sources: manifest }, null, 2), 'utf8');

  const okCount = manifest.filter((s) => s.status === 'ok').length;
  console.log(JSON.stringify({ slug, fetchedAt, okCount, total: manifest.length, sourcePath }, null, 2));
  if (okCount === 0) {
    process.exit(2);
  }
}

function runValidateJson() {
  if (!slug) {
    console.error('Usage: node scripts/safe-ai-pipeline.mjs validate-json <slug>');
    process.exit(1);
  }
  const jsonPath = path.join(runDir, 'facts.json');
  if (!fs.existsSync(jsonPath)) {
    console.error(`Missing ${jsonPath}`);
    process.exit(1);
  }
  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const errors = [];
  if (!data.fetchedAt || typeof data.fetchedAt !== 'string') errors.push('fetchedAt (YYYY.MM.DD) is required');
  if (!Array.isArray(data.sources) || data.sources.length === 0) errors.push('sources array with >= 1 item is required');
  if (!data.facts || typeof data.facts !== 'object') errors.push('facts object is required');

  const rawText = JSON.stringify(data);
  if (/TODO|TBD|要確認（仮）|不明な場合は推測/i.test(rawText)) {
    errors.push('facts.json contains placeholder text; use null for unverified fields');
  }

  if (errors.length > 0) {
    console.error('VALIDATION_FAILED:', errors.join('; '));
    process.exit(1);
  }
  console.log('VALIDATION_OK:', jsonPath);
}

function runCheckArticle() {
  const mdPath = rest[0];
  if (!slug || !mdPath) {
    console.error('Usage: node scripts/safe-ai-pipeline.mjs check-article <slug> <mdPath>');
    process.exit(1);
  }
  const absPath = path.isAbsolute(mdPath) ? mdPath : path.join(rootDir, mdPath);
  if (!fs.existsSync(absPath)) {
    console.error(`Missing ${absPath}`);
    process.exit(1);
  }
  const raw = fs.readFileSync(absPath, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const parts = raw.split(/^---\s*$/m);
  const fm = parts[1] || '';
  const body = parts.slice(2).join('---');
  const plain = body.replace(/[#>*`\-|\[\]()]/g, '').replace(/\s+/g, '');
  const thumb = fm.match(/^image:\s*["']?(.+?)["']?\s*$/m)?.[1]?.trim() || '';

  const errors = [];
  if (!/sourceInfo:/m.test(fm)) errors.push('Missing sourceInfo in frontmatter');
  if (!/lastChecked:/m.test(fm)) errors.push('Missing sourceInfo.lastChecked in frontmatter');
  if (!/sources:/m.test(fm) && !/officialUrl:/m.test(fm)) errors.push('Missing sourceInfo.sources or spotInfo.officialUrl');
  const bodyImages = [...body.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((m) => m[1].trim());
  const seenBodyImages = new Set();
  for (const img of bodyImages) {
    if (seenBodyImages.has(img)) {
      errors.push(`Duplicate image in body: ${img}`);
      break;
    }
    seenBodyImages.add(img);
  }
  if (plain.length < 2001) errors.push(`Plain-text length ${plain.length} is under 2001 chars`);
  if (/\bnull\b(?!²)|undefined|TODO|TBD/i.test(body)) errors.push('Article body contains null/undefined/TODO/TBD');

  if (errors.length > 0) {
    console.error('CHECK_HOLD:', errors.join('; '));
    process.exit(2);
  }
  console.log(JSON.stringify({ status: 'PASS', slug, chars: plain.length, mdPath }, null, 2));
}

function runLogHold() {
  const reason = rest.join(' ') || 'Fact-check discrepancy';
  ensureDir(path.join(rootDir, 'pipeline-runs'));
  const logPath = path.join(rootDir, 'pipeline-runs', 'alerts.log');
  const line = `[${new Date().toISOString()}] HOLD slug=${slug || 'unknown'} reason=${reason}\n`;
  fs.appendFileSync(logPath, line, 'utf8');
  console.log('LOGGED_HOLD:', line.trim());
}

switch (cmd) {
  case 'fetch':
    await runFetch();
    break;
  case 'validate-json':
    runValidateJson();
    break;
  case 'check-article':
    runCheckArticle();
    break;
  case 'log-hold':
    runLogHold();
    break;
  default:
    console.error('Commands: fetch | validate-json | check-article | log-hold');
    process.exit(1);
}
