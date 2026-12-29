#!/usr/bin/env node
/**
 * Generate lightweight 640x400 WebP thumbnails for ArticleCard.astro
 * Keeps original >=1200px images untouched for og:image / Discover / article hero.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const rootDir = process.cwd();
const articlesDir = path.join(rootDir, 'src', 'content', 'articles');
const publicDir = path.join(rootDir, 'public');
const thumbsDir = path.join(publicDir, 'images', 'thumbs');

fs.mkdirSync(thumbsDir, { recursive: true });

const files = fs.readdirSync(articlesDir).filter((f) => f.endsWith('.md'));
const imagePaths = new Set();

for (const f of files) {
  const txt = fs.readFileSync(path.join(articlesDir, f), 'utf8');
  const m = txt.match(/^image:\s*["']?([^"'\r\n]+)["']?\s*$/m);
  if (m && m[1]) {
    imagePaths.add(m[1].trim());
  }
}

let generated = 0;
let skipped = 0;
let totalOrigBytes = 0;
let totalThumbBytes = 0;

for (const imgRel of imagePaths) {
  if (!/^\/images\/.+\.(jpe?g|png|webp)$/i.test(imgRel)) {
    skipped++;
    continue;
  }

  const srcPath = path.join(publicDir, imgRel.replace(/^\//, ''));
  if (!fs.existsSync(srcPath)) {
    console.warn(`Missing source image: ${imgRel}`);
    skipped++;
    continue;
  }

  const baseName = path.basename(imgRel, path.extname(imgRel));
  const destPath = path.join(thumbsDir, `${baseName}.webp`);

  const srcStat = fs.statSync(srcPath);
  totalOrigBytes += srcStat.size;

  if (fs.existsSync(destPath)) {
    const destStat = fs.statSync(destPath);
    if (destStat.mtimeMs >= srcStat.mtimeMs) {
      totalThumbBytes += destStat.size;
      skipped++;
      continue;
    }
  }

  await sharp(srcPath)
    .rotate()
    .resize(640, 400, { fit: 'cover', position: 'centre' })
    .webp({ quality: 78, effort: 4 })
    .toFile(destPath);

  const destStat = fs.statSync(destPath);
  totalThumbBytes += destStat.size;
  generated++;
}

const origMb = (totalOrigBytes / (1024 * 1024)).toFixed(2);
const thumbMb = (totalThumbBytes / (1024 * 1024)).toFixed(2);
const reduction = totalOrigBytes > 0 ? (((totalOrigBytes - totalThumbBytes) / totalOrigBytes) * 100).toFixed(1) : '0.0';

console.log(
  JSON.stringify({
    totalImages: imagePaths.size,
    generated,
    skipped,
    origMb: Number(origMb),
    thumbMb: Number(thumbMb),
    reductionPercent: Number(reduction),
  })
);
