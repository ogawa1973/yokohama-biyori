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

  // Generate サイト管理/affiliate-links.html from monetizeConfig.ts & articles
  const monetizePath = path.join(rootDir, 'src', 'data', 'monetizeConfig.ts');
  if (fs.existsSync(monetizePath)) {
    const mRaw = fs.readFileSync(monetizePath, 'utf8');
    const ctaMatch = mRaw.match(/ctaLinks:\s*\{([\s\S]*?)\n\s*\},?\s*\}\s*as const;/);
    const ctaBlock = ctaMatch ? ctaMatch[1] : '';
    const linkEntries = [];
    const entryRegex = /(\w+):\s*\{([\s\S]*?)\}/g;
    let em;
    while ((em = entryRegex.exec(ctaBlock)) !== null) {
      const key = em[1];
      const body = em[2];
      const url = (body.match(/url:\s*'([^']*)'/) || [])[1] || '';
      const pixelUrl = (body.match(/pixelUrl:\s*'([^']*)'/) || [])[1] || '';
      const label = (body.match(/label:\s*'([^']*)'/) || [])[1] || '';
      const isPr = /isPr:\s*true/.test(body);
      linkEntries.push({ key, url, pixelUrl, label, isPr });
    }

    const ctaArticlesMap = new Map();
    for (const k of ['hotel', 'moving', 'education', 'audible', 'textbook', 'activity', 'parking', 'none']) {
      ctaArticlesMap.set(k, []);
    }
    for (const f of files) {
      const id = f.replace(/\.md$/, '');
      const raw = fs.readFileSync(path.join(articlesDir, f), 'utf8');
      const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      const fmText = fm ? fm[1] : '';
      const title = (fmText.match(/^title:\s*"?(.+?)"?$/m) || [])[1] || id;
      const cat = (fmText.match(/^category:\s*"?([^\r\n"]+)"?/m) || [])[1] || '';
      const cta = (fmText.match(/^ctaType:\s*"?([^\r\n"]+)"?/m) || [])[1] || '';
      let eff = 'none';
      if (id.startsWith('univ-') || id.startsWith('edu-vocational-')) eff = 'textbook';
      else if (cta) eff = cta;
      else if (cat === 'people' || cat === 'culture') eff = 'audible';
      if (!ctaArticlesMap.has(eff)) ctaArticlesMap.set(eff, []);
      ctaArticlesMap.get(eff).push({ id, title });
    }

    const totalCtas = linkEntries.length;
    const activeLinks = linkEntries.filter((e) => Boolean(e.url));
    const a8Count = activeLinks.filter((e) => e.url.includes('a8.net')).length;
    const otherCount = activeLinks.length - a8Count;
    const linkedArticleCount = files.length - (ctaArticlesMap.get('none')?.length || 0);

    const SECONDARY_DESC = {
      internet: 'moving 記事のサブCTA（3回線でローテーション）',
      auHikari: 'moving 記事のサブCTA（3回線でローテーション）',
      softbankHikari: 'moving 記事のサブCTA（3回線でローテーション）',
      medicalBook: 'textbook 記事のサブCTAとして併設',
      activity: 'url設定後、hotel 記事のサブCTA（ローテーション）または単独指定で有効化',
      parking: 'url設定後、hotel 記事のサブCTA（ローテーション）または単独指定で有効化',
    };

    const ctaRows = linkEntries
      .map((item) => {
        const isA8 = item.url.includes('a8.net');
        const aspBadge = !item.url
          ? '<span class="badge muted-badge">未設定（準備中）</span>'
          : isA8
            ? '<span class="badge a8">A8.net</span>'
            : '<span class="badge official">公式/その他</span>';
        const directList = ctaArticlesMap.get(item.key) || [];
        let targetInfo = '';
        if (directList.length > 0) {
          const sample = directList.slice(0, 8).map((a) => `<code>${escapeHtml(a.id)}</code>`).join(', ');
          const more = directList.length > 8 ? ` ほか計 <strong>${directList.length}記事</strong>` : `（計 <strong>${directList.length}記事</strong>）`;
          targetInfo = `<strong>メイン:</strong> ${sample}${more}`;
        } else if (SECONDARY_DESC[item.key]) {
          targetInfo = `<strong>サブ:</strong> ${escapeHtml(SECONDARY_DESC[item.key])}`;
        } else {
          targetInfo = '<span class="muted">未紐づけ</span>';
        }
        const linkCell = item.url
          ? `<a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">リンク確認 ↗</a>`
          : '<span class="muted">未設定</span>';
        return `      <tr>
        <td><code>${escapeHtml(item.key)}</code></td>
        <td>${aspBadge}</td>
        <td><strong>${escapeHtml(item.label)}</strong></td>
        <td>${targetInfo}</td>
        <td class="num">${item.pixelUrl ? 'あり' : 'なし'}</td>
        <td>${linkCell}</td>
      </tr>`;
      })
      .join('\n');

    const CTA_META = [
      { key: 'hotel', name: '宿泊・おでかけ（じゃらんnet）', sub: 'activity / parking 有効化時はサブCTA併設' },
      { key: 'moving', name: '引っ越し・住まい（ハコブ）', sub: 'internet / auHikari / softbankHikari（ローテーション）' },
      { key: 'education', name: '学習・受験（スタディサプリ）', sub: '-' },
      { key: 'audible', name: '歴史・カルチャー（Amazon Audible）', sub: '-' },
      { key: 'textbook', name: '大学・専門学校（専門書アカデミー）', sub: 'medicalBook（メディカルマイスター併設）' },
      { key: 'activity', name: '体験・前売りチケット（準備中）', sub: '-' },
      { key: 'parking', name: '事前予約駐車場（準備中）', sub: '-' },
      { key: 'none', name: 'CTAなし（ニュース・スポーツ等）', sub: '-' },
    ];

    const mappingRows = CTA_META.map((m) => {
      const list = ctaArticlesMap.get(m.key) || [];
      const linkCfg = linkEntries.find((e) => e.key === m.key);
      const labelHtml = linkCfg ? `<div class="note">${escapeHtml(linkCfg.label)}</div>` : '';
      const idsPreview =
        list.length > 0
          ? list.slice(0, 12).map((a) => `<code>${escapeHtml(a.id)}</code>`).join(' ') +
            (list.length > 12 ? ` <span class="note">...ほか計${list.length}本</span>` : '')
          : '<span class="muted">該当記事なし</span>';
      return `      <tr>
        <td><code>${escapeHtml(m.key)}</code></td>
        <td><strong>${escapeHtml(m.name)}</strong>${labelHtml}</td>
        <td class="num"><strong>${list.length}</strong> 本</td>
        <td>${escapeHtml(m.sub)}</td>
        <td>${idsPreview}</td>
      </tr>`;
    }).join('\n');

    const affiliateHtml = `<!doctype html>
<html lang="ja">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="robots" content="noindex, nofollow" />
<title>横浜日和｜アフィリエイト一覧・記事別CTA紐づけ（非公開ローカル資料）</title>
<style>
  body { margin:0; padding:28px 18px 60px; font-family:'Hiragino Sans','Yu Gothic UI',sans-serif; background:#f8fafc; color:#0f172a; line-height:1.6; }
  .wrap { max-width:1160px; margin:0 auto; }
  .hero { background:linear-gradient(135deg,#0f766e,#115e59); color:#fff; border-radius:14px; padding:22px 26px; margin-bottom:20px; }
  .pill { display:inline-block; font-size:11.5px; font-weight:700; letter-spacing:0.08em; background:rgba(255,255,255,0.18); padding:4px 10px; border-radius:999px; margin-bottom:8px; }
  .hero h1 { margin:0 0 6px; font-size:21px; }
  .hero p { margin:0; font-size:13.5px; opacity:0.92; }
  .nav-links { display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; }
  .nav-links a { display:inline-block; padding:5px 12px; border-radius:999px; background:rgba(255,255,255,0.18); color:#fff; text-decoration:none; font-size:12.5px; font-weight:700; }
  .nav-links a:hover { background:rgba(255,255,255,0.3); }
  .summary { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px; margin-bottom:20px; }
  .box { background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:14px 16px; }
  .box .lbl { font-size:12px; color:#475569; font-weight:700; }
  .box .val { font-size:21px; font-weight:700; color:#115e59; margin-top:4px; }
  section { background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:18px 20px; margin-bottom:18px; }
  h2 { margin:0 0 12px; font-size:17px; color:#115e59; }
  table { width:100%; border-collapse:collapse; font-size:13.5px; }
  th, td { padding:10px 11px; border-bottom:1px solid #e2e8f0; text-align:left; vertical-align:top; }
  th { background:#f1f5f9; font-weight:700; white-space:nowrap; }
  td.num { text-align:center; white-space:nowrap; }
  code { background:#f1f5f9; padding:2px 6px; border-radius:4px; font-size:12px; }
  .note { font-size:11.5px; color:#64748b; margin-top:3px; }
  .muted { color:#94a3b8; font-size:12px; }
  .badge { display:inline-block; padding:2px 8px; border-radius:999px; font-size:11.5px; font-weight:700; white-space:nowrap; }
  .a8 { background:#eef2ff; color:#3730a3; }
  .official { background:#f0fdfa; color:#0f766e; }
  .muted-badge { background:#f1f5f9; color:#64748b; }
  @media (max-width:768px) { .summary { grid-template-columns:repeat(2,1fr); } }
</style>
</head>
<body>
<div class="wrap">
  <div class="hero">
    <span class="pill">NON-PUBLIC LOCAL REFERENCE（非公開・ローカル専用）</span>
    <h1>横浜日和｜アフィリエイト一覧・記事別CTA紐づけ</h1>
    <p>最終更新：${dateLabel}｜ソース：<code>src/data/monetizeConfig.ts</code>・<code>src/pages/articles/[id].astro</code></p>
    <div class="nav-links">
      <a href="./site-overview.html">サイト構成＆運用情報</a>
      <a href="./article-stats.html">記事統計・写真一覧</a>
    </div>
  </div>

  <div class="summary">
    <div class="box"><div class="lbl">登録アフィリエイト枠</div><div class="val">${totalCtas} 件</div></div>
    <div class="box"><div class="lbl">有効リンク（A8 / 他）</div><div class="val">${activeLinks.length} 件（${a8Count} / ${otherCount}）</div></div>
    <div class="box"><div class="lbl">CTA表示中の記事数</div><div class="val">${linkedArticleCount} / ${files.length} 記事</div></div>
    <div class="box"><div class="lbl">準備中の新規枠</div><div class="val">${totalCtas - activeLinks.length} 件</div></div>
  </div>

  <section>
    <h2>1. 登録済みアフィリエイト一覧（全${totalCtas}件）</h2>
    <table>
      <thead>
        <tr><th>キー名</th><th>ASP</th><th>ボタン表記</th><th>紐づけ先・用途</th><th>計測ピクセル</th><th>URL</th></tr>
      </thead>
      <tbody>
${ctaRows}
      </tbody>
    </table>
  </section>

  <section>
    <h2>2. CTA種別ごとの記事マッピング一覧（全${files.length}記事）</h2>
    <table>
      <thead>
        <tr><th>CTAキー</th><th>案内ジャンル・ボタン表記</th><th>対象記事数</th><th>サブCTA連携</th><th>該当記事ID（抜粋）</th></tr>
      </thead>
      <tbody>
${mappingRows}
      </tbody>
    </table>
  </section>
</div>
</body>
</html>
`;
    fs.writeFileSync(path.join(kanriDir, 'affiliate-links.html'), affiliateHtml, 'utf8');
  }
}

console.log(JSON.stringify({ total, over5, sumPhotos, sumSvgs, dateLabel }));
