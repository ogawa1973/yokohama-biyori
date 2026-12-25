#!/usr/bin/env node
/**
 * Regenerates article-stats.html and updates counts/date in site-overview.html,
 * then syncs both to サイト管理/ if that folder exists.
 * Local-only files (gitignored).
 */
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const articlesDir = path.join(rootDir, 'src', 'content', 'articles');

function todayJstLabel() {
  const jst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return `${jst.getUTCFullYear()}年${jst.getUTCMonth() + 1}月${jst.getUTCDate()}日`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const files = fs.readdirSync(articlesDir).filter((f) => f.endsWith('.md'));
const rows = files.map((file) => {
  const id = path.basename(file, '.md');
  const raw = fs.readFileSync(path.join(articlesDir, file), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const parts = raw.split(/^---\s*$/m);
  const fm = parts[1] || '';
  const body = parts.slice(2).join('---');

  const title = fm.match(/^title:\s*["']?(.+?)["']?\s*$/m)?.[1]?.replace(/^["']|["']$/g, '') || id;
  const cat = fm.match(/^category:\s*["']?(.+?)["']?\s*$/m)?.[1]?.replace(/^["']|["']$/g, '') || '';
  const thumb = fm.match(/^image:\s*["']?(.+?)["']?\s*$/m)?.[1]?.replace(/^["']|["']$/g, '') || '';

  const plain = body.replace(/[#>*`\-|\[\]()]/g, '').replace(/\s+/g, '');
  const chars = plain.length;
  const mins = Math.max(1, Math.ceil(chars / 500));

  let photos = 0;
  let svgs = 0;
  if (/\.svg$/i.test(thumb)) svgs++;
  else if (thumb) photos++;

  for (const m of body.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
    if (/\.svg$/i.test(m[1])) svgs++;
    else photos++;
  }

  return { id, title, cat, chars, mins, photos, svgs };
}).sort((a, b) => a.chars - b.chars);

const total = rows.length;
const over5 = rows.filter((r) => r.mins >= 5).length;
const sumPhotos = rows.reduce((acc, r) => acc + r.photos, 0);
const sumSvgs = rows.reduce((acc, r) => acc + r.svgs, 0);
const dateLabel = todayJstLabel();

const trList = rows.map((r) => {
  const badge = r.mins >= 5 ? '<span class="ok">5分以上</span>' : '<span class="todo">5分未満</span>';
  return `      <tr><td><code>${escapeHtml(r.id)}</code></td><td>${escapeHtml(r.title)}</td><td>${escapeHtml(r.cat)}</td><td class='num'>${r.chars}</td><td class='num'>${r.mins}分</td><td class='num'>${r.photos}</td><td class='num'>${r.svgs}</td><td>${badge}</td></tr>`;
}).join('\n');

const statsHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="robots" content="noindex, nofollow" />
<title>全記事 文字数・写真・イラスト数一覧（非公開）</title>
<style>
  body { margin:0; padding:28px 18px 60px; font-family:'Zen Kaku Gothic New','Yu Gothic UI',sans-serif; background:#faf9f6; color:#2b2b2b; }
  .wrap { max-width:1160px; margin:0 auto; }
  h1 { margin:0 0 8px; font-size:22px; color:#2c5e42; }
  .sub { margin:0 0 20px; font-size:13.5px; color:#6e6a64; }
  .summary { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px; margin-bottom:20px; }
  .box { background:#fff; border:1px solid #e8e4dc; border-radius:12px; padding:14px 16px; }
  .box .lbl { font-size:12px; color:#6e6a64; font-weight:700; }
  .box .val { font-size:22px; font-weight:700; color:#2c5e42; margin-top:4px; }
  table { width:100%; border-collapse:collapse; background:#fff; border:1px solid #e8e4dc; border-radius:12px; overflow:hidden; font-size:13.5px; }
  th, td { padding:10px 12px; border-bottom:1px solid #e8e4dc; text-align:left; }
  th { background:#f3efe9; font-weight:700; white-space:nowrap; }
  td.num { text-align:right; font-variant-numeric:tabular-nums; white-space:nowrap; }
  code { background:#f3efe9; padding:2px 6px; border-radius:4px; font-size:12px; }
  .ok { display:inline-block; padding:2px 8px; border-radius:999px; background:#eef5f0; color:#2c5e42; font-size:12px; font-weight:700; white-space:nowrap; }
  .todo { display:inline-block; padding:2px 8px; border-radius:999px; background:#fdf1ea; color:#b85321; font-size:12px; font-weight:700; white-space:nowrap; }
  @media (max-width:768px) { .summary { grid-template-columns:repeat(2,1fr); } }
</style>
</head>
<body>
<div class="wrap">
  <h1>全記事 文字数・写真数・イラスト（図解）数一覧</h1>
  <p class="sub">※非公開ローカル資料｜最終更新：${dateLabel}｜文字数昇順（短い記事が上）｜写真・イラスト数はアイキャッチ画像＋記事本文内の合計です。</p>
  <div class="summary">
    <div class="box"><div class="lbl">総記事数</div><div class="val">${total} 記事</div></div>
    <div class="box"><div class="lbl">読了5分以上（2,001字〜）</div><div class="val">${over5} / ${total} 記事</div></div>
    <div class="box"><div class="lbl">使用写真数（延べ）</div><div class="val">${sumPhotos} 枚</div></div>
    <div class="box"><div class="lbl">使用イラスト・図解（延べ）</div><div class="val">${sumSvgs} 点</div></div>
  </div>
  <table>
    <thead>
      <tr><th>ID</th><th>タイトル</th><th>カテゴリ</th><th>文字数</th><th>読了目安</th><th>写真</th><th>イラスト・図解</th><th>状況</th></tr>
    </thead>
    <tbody>
${trList}
    </tbody>
  </table>
</div>
</body>
</html>
`;

const statsPath = path.join(rootDir, 'article-stats.html');
fs.writeFileSync(statsPath, statsHtml, 'utf8');

const overviewPath = path.join(rootDir, 'site-overview.html');
if (fs.existsSync(overviewPath)) {
  let overview = fs.readFileSync(overviewPath, 'utf8');
  overview = overview
    .replace(/最終更新：\d{4}年\d{1,2}月\d{1,2}日/, `最終更新：${dateLabel}`)
    .replace(
      /<div class="lbl">公開記事数<\/div><div class="val">[^<]+<\/div>/,
      `<div class="lbl">公開記事数</div><div class="val">${total} 記事（5分〜 ${over5}/${total}）</div>`
    );
  fs.writeFileSync(overviewPath, overview, 'utf8');
}

const kanriDir = path.join(rootDir, 'サイト管理');
if (fs.existsSync(kanriDir)) {
  fs.copyFileSync(statsPath, path.join(kanriDir, 'article-stats.html'));
  if (fs.existsSync(overviewPath)) {
    fs.copyFileSync(overviewPath, path.join(kanriDir, 'site-overview.html'));
  }
}

console.log(JSON.stringify({ total, over5, sumPhotos, sumSvgs, dateLabel }));
