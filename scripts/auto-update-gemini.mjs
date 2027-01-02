#!/usr/bin/env node
/**
 * 4-Stage Safe AI Automation Runner (GitHub Actions - Daily 10:00 JST)
 * Supports modes ("both" runs all 3 stages):
 *   - official: Check official pages for updates to news-latest-1.md / expo-7.md
 *   - openclose: Create or update monthly open/close summary (news-openclose-YYYYMM.md) from official announcements
 *   - demand:   Pick 1 non-duplicate high-demand topic, fetch official sources, extract JSON (null-strict),
 *               write 2100+ char article with writer voice rules, run separate AI fact-check.
 *   - events:   Check future/ongoing event articles (event-*.md) against their official URLs for schedule/fee changes.
 *   - freshness: Rotate through stale articles (missing lastChecked or >= 90 days old, up to 2/day) and safely update if official pages changed.
 * Outputs to GITHUB_OUTPUT:
 *   status = PASS_CHANGED | NO_CHANGES | HOLD | SKIPPED_NO_KEY
 *   files  = space-separated list of changed/created article paths
 */
import fs from 'node:fs';
import path from 'node:path';

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const MODE = process.env.PIPELINE_MODE || 'both'; // 'official' | 'demand' | 'both'
const GITHUB_OUTPUT = process.env.GITHUB_OUTPUT;
const rootDir = process.cwd();
const articlesDir = path.join(rootDir, 'src', 'content', 'articles');

const OFFICIAL_TARGETS = [
  { label: '横浜市 公式ウェブサイト', url: 'https://www.city.yokohama.lg.jp/' },
  { label: '横浜市 記者発表・最新ニュース', url: 'https://www.city.yokohama.lg.jp/city-info/koho-kocho/press/' },
  { label: '横浜観光情報（横浜市観光協会）', url: 'https://www.welcome.city.yokohama.jp/' },
  { label: 'GREEN×EXPO 2027 公式ウェブサイト', url: 'https://expo2027yokohama.or.jp/' },
];

const EXISTING_PHOTOS = [
  '/images/photo-hall.jpg',
  '/images/photo-park.jpg',
  '/images/photo-flower-walk.jpg',
  '/images/photo-stroll.jpg',
  '/images/photo-study-desk.jpg',
  '/images/photo-zoo.jpg',
  '/images/photo-expo2027.jpg',
];

function setOutput(key, value) {
  if (GITHUB_OUTPUT) {
    fs.appendFileSync(GITHUB_OUTPUT, `${key}=${value}\n`, 'utf8');
  }
}

function todayJst(sep = '.') {
  const jst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  const y = jst.getUTCFullYear();
  const m = String(jst.getUTCMonth() + 1).padStart(2, '0');
  const d = String(jst.getUTCDate()).padStart(2, '0');
  return `${y}${sep}${m}${sep}${d}`;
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

async function fetchPages(targets, outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  const chunks = [];
  const fetchedSources = [];
  for (const target of targets) {
    try {
      const res = await fetch(target.url, {
        headers: { 'User-Agent': 'YokohamaBiyoriBot/1.0 (+https://yokohama-biyori.com)' },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const html = await res.text();
      const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const label = target.label || (titleMatch ? stripHtml(titleMatch[1]) : target.url);
      const text = stripHtml(html).slice(0, 20000);
      if (text.length < 100) throw new Error('Extracted text too short');
      chunks.push(`=== ${label} (${target.url}) ===\n${text}`);
      fetchedSources.push({ label, url: target.url });
    } catch (err) {
      console.warn(`Warn: failed to fetch ${target.url}: ${err.message}`);
    }
  }
  const sourceText = chunks.join('\n\n');
  fs.writeFileSync(path.join(outDir, 'source.txt'), sourceText, 'utf8');
  return { sourceText, fetchedSources };
}

let resolvedModel = MODEL;

function parseGeminiFlashScore(name) {
  if (name === 'gemini-flash-latest') return 999999;
  const m = name.match(/^gemini-(\d+)(?:\.(\d+))?-flash(-lite)?/i);
  if (!m) return 0;
  const major = Number(m[1] || 0);
  const minor = Number(m[2] || 0);
  const isPreview = /(preview|exp)/i.test(name) ? -0.1 : 0;
  const isLite = m[3] ? 0.05 : 0.02;
  return major * 100 + minor + isLite + isPreview;
}

async function resolveCandidateModels() {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`, {
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`ListModels HTTP ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const models = (data.models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map((m) => m.name.replace(/^models\//, ''))
    .filter((n) => !/(tts|image|audio|embedding|aqa|robotics|computer-use)/i.test(n))
    .filter((n) => /flash/i.test(n));
  models.sort((a, b) => parseGeminiFlashScore(b) - parseGeminiFlashScore(a));
  return [...new Set(models)];
}

async function callGemini(prompt, expectJson = false) {
  const attempt = async (modelName) => {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${API_KEY}`;
    const body = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        ...(expectJson ? { responseMimeType: 'application/json' } : {}),
      },
    };
    return await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60000),
    });
  };
  let res = await attempt(resolvedModel);
  if (res.status === 404) {
    const candidates = await resolveCandidateModels();
    for (const cand of candidates) {
      if (cand === resolvedModel) continue;
      const tryRes = await attempt(cand);
      if (tryRes.status !== 404) {
        resolvedModel = cand;
        console.log(`Switched Gemini model to ${resolvedModel}`);
        res = tryRes;
        break;
      }
    }
  }
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API HTTP ${res.status}: ${errText.slice(0, 300)}`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini API returned empty response');
  }
  return expectJson ? JSON.parse(text) : text;
}

function mechanicalCheck(mdContent) {
  const norm = mdContent.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const parts = norm.split(/^---\s*$/m);
  const fm = parts[1] || '';
  const body = parts.slice(2).join('---');
  const plain = body.replace(/[#>*`\-|\[\]()]/g, '').replace(/\s+/g, '');

  const errors = [];
  if (!/title:/m.test(fm)) errors.push('Missing title');
  if (!/sourceInfo:/m.test(fm)) errors.push('Missing sourceInfo');
  if (!/lastChecked:/m.test(fm)) errors.push('Missing lastChecked');
  if (!/sources:/m.test(fm) && !/officialUrl:/m.test(fm)) errors.push('Missing sources/officialUrl');
  if (plain.length < 2001) errors.push(`chars=${plain.length} (<2001)`);
  if (/\bnull\b|\bundefined\b|\bTODO\b|\bTBD\b/i.test(body)) errors.push('Contains null/TODO/TBD in body');

  return { ok: errors.length === 0, chars: plain.length, errors };
}

async function aiFactCheck(sourceText, mdContent) {
  const factCheckPrompt = `あなたは厳格なファクトチェッカーです。
「公式ページ原文」と「記事Markdown」を見比べ、以下の観点で検品してJSONのみで回答してください。

検品基準:
1. 記事内の数値・日程・料金・時間・制度ルールに、公式ページ原文と矛盾するもの、または原文に書かれていない断定・捏造がないか？
2. 行っていない店舗・体験を「昨日行った・食べた」等と偽装する虚偽の実体験が書かれていないか？

出力JSONスキーマ:
{
  "pass": boolean,
  "issues": string[]
}

【公式ページ原文】
${sourceText}

【記事Markdown】
${mdContent}`;
  return await callGemini(factCheckPrompt, true);
}

function recordHold(holds, stage, reason) {
  holds.push(`- **${stage}**: ${reason}`);
  console.error(`HOLD [${stage}]: ${reason}`);
}

async function runOfficialUpdate(fetchedAt, holds, changedFiles) {
  const runDir = path.join(rootDir, 'pipeline-runs', 'auto-official');
  const { sourceText, fetchedSources } = await fetchPages(OFFICIAL_TARGETS, runDir);
  if (fetchedSources.length === 0) {
    recordHold(holds, '公式更新チェック', 'すべての公式ページの取得に失敗しました。');
    return;
  }

  const newsPath = path.join(articlesDir, 'news-latest-1.md');
  const expo7Path = path.join(articlesDir, 'expo-7.md');
  const currentNews = fs.readFileSync(newsPath, 'utf8');
  const currentExpo7 = fs.existsSync(expo7Path) ? fs.readFileSync(expo7Path, 'utf8') : '';

  const extractPrompt = `あなたは地域メディアの厳格なデータ抽出係です。
以下の「公式ページ原文」だけを読み、既存記事（news-latest-1.md / expo-7.md）にまだ反映されていない「新しい公式発表・日程変更・重要な地域ニュース」があるか判定し、JSONのみで出力してください。

厳格ルール:
- 原文に明記されていない項目・数値・日程・料金は絶対に推測せず、必ず null を出力すること。
- 些細な文言変更や既知の情報だけの場合は hasNewUpdate を false にすること。

出力JSONスキーマ:
{
  "hasNewUpdate": boolean,
  "targetFile": "news-latest-1.md" | "expo-7.md" | null,
  "summary": string | null,
  "facts": [
    {
      "topic": string,
      "dateOrPeriod": string | null,
      "feeOrRule": string | null,
      "locationOrTarget": string | null,
      "sourceUrl": string
    }
  ]
}

【既存記事: news-latest-1.md】
${currentNews.slice(0, 4000)}

【既存記事: expo-7.md】
${currentExpo7.slice(0, 3000)}

【公式ページ原文（取得日: ${fetchedAt}）】
${sourceText}`;

  const extracted = await callGemini(extractPrompt, true);
  fs.writeFileSync(path.join(runDir, 'facts.json'), JSON.stringify({ fetchedAt, sources: fetchedSources, ...extracted }, null, 2), 'utf8');

  if (!extracted.hasNewUpdate || !extracted.targetFile || !Array.isArray(extracted.facts) || extracted.facts.length === 0) {
    console.log('OFFICIAL_CHECK: NO_NEW_UPDATES');
    return;
  }

  const targetRel = path.join('src', 'content', 'articles', path.basename(extracted.targetFile));
  const targetAbs = path.join(rootDir, targetRel);
  if (!fs.existsSync(targetAbs)) {
    recordHold(holds, '公式更新チェック', `対象ファイルが見つかりません: ${targetRel}`);
    return;
  }
  const originalMd = fs.readFileSync(targetAbs, 'utf8');

  const writePrompt = `あなたは「横浜日和・旭便り」の編集者です。
以下の「既存記事」に対し、「抽出済みJSON（facts.json）」の事実だけを追加・更新した完全なMarkdownファイル全文を出力してください。

厳格ルール:
- 出力はMarkdown本文（先頭の --- から始まるfrontmatterを含む）のみ。コードブロック(\`\`\`)で囲まないこと。
- facts.json にない数値・日程・料金・体験談は絶対に書かないこと（null の項目は触れない）。
- frontmatter の date と sourceInfo.lastChecked を "${fetchedAt}" に更新すること。
- ライター口調ルール（sakura/miwaは導入・まとめで親しみやすい生活者目線、kenta/takumiは客観的な表・チェックリスト中心）を守り、本文プレーンテキストは2,050文字以上を維持すること。

【既存記事】
${originalMd}

【抽出済みJSON (facts.json)】
${JSON.stringify(extracted, null, 2)}`;

  let updatedMd = (await callGemini(writePrompt, false)).trim();
  updatedMd = updatedMd.replace(/^```(?:markdown|md)?\r?\n/i, '').replace(/\r?\n```$/i, '').trim() + '\n';

  const mech = mechanicalCheck(updatedMd);
  if (!mech.ok) {
    recordHold(holds, '公式更新チェック', `機械チェック不合格: ${mech.errors.join(', ')}`);
    return;
  }

  const checkResult = await aiFactCheck(sourceText, updatedMd);
  if (!checkResult.pass) {
    recordHold(holds, '公式更新チェック', `別AIファクトチェック不合格: ${(checkResult.issues || []).join(' / ')}`);
    return;
  }

  fs.writeFileSync(targetAbs, updatedMd, 'utf8');
  changedFiles.push(targetRel.replace(/\\/g, '/'));
  console.log(`OFFICIAL_UPDATED: ${targetRel} (${mech.chars} chars)`);
}

async function runDemandCreation(fetchedAt, holds, changedFiles) {
  const maxDemand = Math.min(2, Math.max(1, Number(process.env.MAX_DEMAND_ARTICLES || 2)));
  const existingFiles = fs.readdirSync(articlesDir).filter((f) => f.endsWith('.md')).sort();
  const summaryLines = existingFiles.map((f) => {
    const raw = fs.readFileSync(path.join(articlesDir, f), 'utf8');
    const t = raw.match(/^title:\s*["']?(.+?)["']?\s*$/m)?.[1] || f;
    return `- ${f}: ${t}`;
  });
  const dateSlug = todayJst('');

  for (let slot = 1; slot <= maxDemand; slot++) {
    const runDir = path.join(rootDir, 'pipeline-runs', `auto-demand-${slot}`);
    const candidateSlug = `local-${dateSlug}-${slot}`;
    if (existingFiles.includes(`${candidateSlug}.md`)) {
      console.log(`DEMAND_CREATE: Today's article (${candidateSlug}.md) already exists; skipping.`);
      continue;
    }

    const existingSummary = summaryLines.join('\n');

    // Step 1: Select 1 distinct non-duplicate topic + verifiable official URLs
    const topicPrompt = `あなたは「横浜日和」の編集長です。
以下の「既存記事一覧」とテーマが重複（カニバリ）しない、横浜市全体（みなとみらい・横浜駅・関内・旭区・相鉄線沿線等）のおでかけ・暮らし・イベント・GREEN×EXPO 2027 に関する「検索需要の高い地域お役立ちテーマ」を1つだけ提案してください。

注意:
- 横浜市内（横浜駅・みなとみらい・関内・新横浜・相鉄線沿線・旭区等）の**「新規オープン・新施設開業・閉店・閉館」**に関する公式発表や未カバーの実用テーマがある場合は優先的に取り上げること（その場合は category: "news", categoryLabel: "ニュース", タグに "#新規オープン" または "#閉店" を付与すること。`/news/` ページの「新規オープン・閉店」コーナーに自動集約されます）。
- すでに十分な既存記事があるため、無理に重複テーマを作らず、明確に未カバーの実用テーマがある場合のみ shouldCreate: true にすること。
- 情報源として必ず日本の公的・公式ページURL（city.yokohama.lg.jp, welcome.city.yokohama.jp, pref.kanagawa.jp, expo2027yokohama.or.jp, hama-midorinokyokai.or.jp, sotetsu.co.jp 等、トップページや確実に存在する一覧ページ）を1〜3個指定すること。
- writerId は sakura / kenta / miwa / takumi から選ぶこと。
- category は news / spot / moving / events / education / history / entertainment / sports から、categoryLabel は「最新ニュース」「おでかけ」「暮らし」「イベント」「教育」「歴史」「エンタメ鑑賞」「スポーツ観戦」から選ぶこと。

出力JSONスキーマ:
{
  "shouldCreate": boolean,
  "topicTitle": string | null,
  "area": string | null,
  "category": "news" | "spot" | "moving" | "events" | "education" | "history" | "entertainment" | "sports" | null,
  "categoryLabel": string | null,
  "writerId": "sakura" | "kenta" | "miwa" | "takumi" | null,
  "officialUrls": string[]
}

【既存記事一覧（全${summaryLines.length}本）】
${existingSummary}`;

    const plan = await callGemini(topicPrompt, true);
    if (!plan.shouldCreate || !plan.topicTitle || !Array.isArray(plan.officialUrls) || plan.officialUrls.length === 0) {
      console.log(`DEMAND_CREATE (slot ${slot}): No distinct non-duplicate topic needed today.`);
      break;
    }

    // Step 2: Grounding (fetch official URLs)
    const targets = plan.officialUrls.slice(0, 3).map((u) => ({ url: u }));
    const { sourceText, fetchedSources } = await fetchPages(targets, runDir);
    if (fetchedSources.length === 0) {
      recordHold(holds, '需要記事作成', `指定された公式URLの取得に失敗しました (${plan.officialUrls.join(', ')})`);
      continue;
    }

    // Step 3: Extract facts strictly into JSON (null for missing)
    const extractPrompt = `あなたは厳格なデータ抽出係です。
テーマ「${plan.topicTitle}」について、以下の「公式ページ原文」に書かれている事実だけをJSONへ抽出してください。

厳格ルール:
- 原文に明記されていない数値・料金・時間・制度条件・住所は絶対に推測せず、必ず null と出力すること。

出力JSONスキーマ:
{
  "topic": string,
  "fetchedAt": "${fetchedAt}",
  "sources": ${JSON.stringify(fetchedSources)},
  "facts": [
    {
      "heading": string,
      "details": string[],
      "dateOrHours": string | null,
      "feeOrCost": string | null,
      "accessOrLocation": string | null
    }
  ]
}

【公式ページ原文】
${sourceText}`;

    const extracted = await callGemini(extractPrompt, true);
    fs.writeFileSync(path.join(runDir, 'facts.json'), JSON.stringify(extracted, null, 2), 'utf8');

    if (!Array.isArray(extracted.facts) || extracted.facts.length === 0) {
      recordHold(holds, '需要記事作成', `公式原文から「${plan.topicTitle}」の十分な事実を抽出できませんでした。`);
      continue;
    }

    // Pick a relevant existing image
    const photo = plan.category === 'spot' ? '/images/photo-park.jpg' : plan.category === 'moving' ? '/images/photo-study-desk.jpg' : '/images/photo-hall.jpg';

    // Step 4: Write full 2,100+ char article strictly from facts.json
    const writePrompt = `あなたは「横浜日和」のライター（writerId: "${plan.writerId || 'kenta'}"）です。
以下の「抽出済みJSON（facts.json）」の事実だけをもとに、読みごたえのある構成（本文プレーンテキスト 3,000〜4,500文字）の新規記事Markdownを1本執筆してください。

厳格ルール:
1. facts.json に記載がない数値・日程・料金・時間・住所・ルールは絶対に書かない（null の項目は推測で埋めない）。
2. 行っていない体験・食べていない感想（「昨日食べた」「実際に行ったら…」）は絶対に書かない。
3. ライター口調ルール：
   - sakura / miwa の場合：導入・まとめ・コラムでブログのような親しみやすい語り口と生活者目線の共感を入れる（ただし事実補足の範囲内）。
   - kenta / takumi の場合：客観的な比較表・チェックリストを中心に明快にまとめる。
4. 「味のある凝った独自記事」ルール（平坦なまとめ禁止）：
   - 冒頭は「〇〇は人気のスポットです」のような一般論で始めず、読者の具体的な場面（シーン）や迷いから入る。
   - 公式サイトの概要を言い換えるだけでなく、facts.json にある「混雑回避・料金や割引の条件・アクセス動線・時間帯別の注意点」を通な比較軸として整理する。
   - FAQ（2〜3問）は「営業時間は？」等の平板な質問を避け、予約要否・駐車場の注意点・雨天時の動き方など検索者が本当に迷う生々しい実務疑問にfacts.jsonベースで答える。
5. 必ず Markdown比較表・チェックリスト・FAQ（2〜3問）・まとめ を含めること。
6. 以下のfrontmatter形式を厳守し、コードブロック(\`\`\`)で囲まずMarkdown全文のみ出力すること：
---
title: "..."
excerpt: "..."
category: "${plan.category || 'moving'}"
categoryLabel: "${plan.categoryLabel || '暮らし'}"
area: "${plan.area || '横浜全域'}"
date: "${fetchedAt}"
image: "${photo}"
tags: ["#横浜", "#おでかけ"]
isNew: true
writerId: "${plan.writerId || 'kenta'}"
sourceInfo:
  lastChecked: "${fetchedAt}"
  sources:
${fetchedSources.map((s) => `    - label: "${s.label.replace(/"/g, '')}"\n      url: "${s.url}"`).join('\n')}
---

【抽出済みJSON (facts.json)】
${JSON.stringify(extracted, null, 2)}`;

    let newMd = (await callGemini(writePrompt, false)).trim();
    newMd = newMd.replace(/^```(?:markdown|md)?\r?\n/i, '').replace(/\r?\n```$/i, '').trim() + '\n';

    // Step 5: Mechanical check + Separate AI Fact-Check
    const mech = mechanicalCheck(newMd);
    if (!mech.ok) {
      recordHold(holds, `需要記事作成(${candidateSlug})`, `機械チェック不合格: ${mech.errors.join(', ')}`);
      continue;
    }

    const checkResult = await aiFactCheck(sourceText, newMd);
    if (!checkResult.pass) {
      recordHold(holds, `需要記事作成(${candidateSlug})`, `別AIファクトチェック不合格: ${(checkResult.issues || []).join(' / ')}`);
      continue;
    }

    const targetRel = `src/content/articles/${candidateSlug}.md`;
    fs.writeFileSync(path.join(rootDir, targetRel), newMd, 'utf8');
    changedFiles.push(targetRel);
    existingFiles.push(`${candidateSlug}.md`);
    summaryLines.push(`- ${candidateSlug}.md: ${plan.topicTitle}`);
    console.log(`DEMAND_CREATED: ${targetRel} (${mech.chars} chars)`);
  }
}

function getEventEndDate(rawMd, fileName) {
  const fm = rawMd.split(/^---\s*$/m)[1] || '';
  const closedLine = fm.match(/^\s*closed:\s*["']?(.+?)["']?\s*$/m)?.[1] || '';
  const titleLine = fm.match(/^title:\s*["']?(.+?)["']?\s*$/m)?.[1] || '';
  const searchText = `${closedLine} ${titleLine}`;

  const yearHint =
    Number(searchText.match(/(20\d{2})年/)?.[1]) ||
    Number(fileName.match(/(20\d{2})/)?.[1]) ||
    new Date(Date.now() + 9 * 60 * 60 * 1000).getUTCFullYear();

  const dates = [];
  for (const m of searchText.matchAll(/(?:(20\d{2})年)?(\d{1,2})月(\d{1,2})日/g)) {
    const y = m[1] ? Number(m[1]) : yearHint;
    dates.push(new Date(Date.UTC(y, Number(m[2]) - 1, Number(m[3]))));
  }
  for (const m of searchText.matchAll(/(\d{1,2})\/(\d{1,2})/g)) {
    dates.push(new Date(Date.UTC(yearHint, Number(m[1]) - 1, Number(m[2]))));
  }
  if (dates.length === 0) return null;
  dates.sort((a, b) => b.getTime() - a.getTime());
  return dates[0];
}

function extractArticleOfficialUrls(rawMd) {
  const fm = rawMd.split(/^---\s*$/m)[1] || '';
  const urls = [];
  for (const m of fm.matchAll(/^\s*url:\s*["']?(https?:\/\/[^"'\s]+)["']?\s*$/gm)) {
    urls.push({ label: m[1], url: m[1] });
  }
  const officialUrl = fm.match(/^\s*officialUrl:\s*["']?(https?:\/\/[^"'\s]+)["']?\s*$/m)?.[1];
  if (officialUrl && !urls.some((u) => u.url === officialUrl)) {
    urls.unshift({ label: officialUrl, url: officialUrl });
  }
  return urls.slice(0, 2);
}

async function runFutureEventsCheck(fetchedAt, holds, changedFiles) {
  const jstNow = new Date(Date.now() + 9 * 60 * 60 * 1000);
  const todayUtc = new Date(Date.UTC(jstNow.getUTCFullYear(), jstNow.getUTCMonth(), jstNow.getUTCDate()));

  const eventFiles = fs
    .readdirSync(articlesDir)
    .filter((f) => f.startsWith('event-') && f.endsWith('.md'))
    .sort();

  const futureEvents = [];
  for (const f of eventFiles) {
    const absPath = path.join(articlesDir, f);
    const rawMd = fs.readFileSync(absPath, 'utf8');
    const endDate = getEventEndDate(rawMd, f);
    if (!endDate || endDate.getTime() >= todayUtc.getTime()) {
      const urls = extractArticleOfficialUrls(rawMd);
      if (urls.length > 0) {
        futureEvents.push({ file: f, absPath, rawMd, urls });
      }
    }
  }

  console.log(`FUTURE_EVENTS_CHECK: Checking ${futureEvents.length} future/ongoing event articles.`);

  for (const ev of futureEvents) {
    const slug = ev.file.replace(/\.md$/, '');
    const runDir = path.join(rootDir, 'pipeline-runs', `event-check-${slug}`);
    const { sourceText, fetchedSources } = await fetchPages(ev.urls, runDir);
    if (fetchedSources.length === 0) {
      console.warn(`FUTURE_EVENTS_CHECK [${slug}]: Could not fetch official URLs, skipping.`);
      continue;
    }

    const extractPrompt = `あなたは地域メディアの厳格なイベント情報チェッカーです。
以下の「公式ページ原文」と「既存のイベント記事」を比較し、開催日程の変更・延期・中止・開催時間の変更・入場料金の変更・重要な新企画の公式発表など、記事を更新すべき明確な変更点があるか判定してください。

厳格ルール:
- 原文に明記されていない項目・数値・日程・料金は絶対に推測せず、必ず null を出力すること。
- 記事内の情報がすでに公式と一致している場合、または些細な表現の違いだけの場合は hasNewUpdate を false にすること。
- 汎用一覧ページ（特定のイベント詳細が記載されていない場合）でも、記載がなければ無理に更新せず hasNewUpdate: false にすること。

出力JSONスキーマ:
{
  "hasNewUpdate": boolean,
  "summary": string | null,
  "facts": [
    {
      "topic": string,
      "dateOrPeriod": string | null,
      "feeOrRule": string | null,
      "locationOrTarget": string | null,
      "sourceUrl": string
    }
  ]
}

【既存イベント記事: ${ev.file}】
${ev.rawMd.slice(0, 4500)}

【公式ページ原文（取得日: ${fetchedAt}）】
${sourceText}`;

    const extracted = await callGemini(extractPrompt, true);
    fs.writeFileSync(
      path.join(runDir, 'facts.json'),
      JSON.stringify({ fetchedAt, sources: fetchedSources, ...extracted }, null, 2),
      'utf8'
    );

    if (!extracted.hasNewUpdate || !Array.isArray(extracted.facts) || extracted.facts.length === 0) {
      console.log(`FUTURE_EVENTS_CHECK [${slug}]: NO_CHANGES`);
      continue;
    }

    const writePrompt = `あなたは「横浜日和・旭便り」の編集者です。
以下の「既存イベント記事」に対し、「抽出済みJSON（facts.json）」で検出された変更点（日程・時間・料金・中止・新情報等）だけを正確に反映して更新した完全なMarkdownファイル全文を出力してください。

厳格ルール:
- 出力はMarkdown本文（先頭の --- から始まるfrontmatterを含む）のみ。コードブロック(\`\`\`)で囲まないこと。
- facts.json にない数値・日程・料金・体験談は絶対に書かないこと（null の項目は推測しない）。
- frontmatter の date と sourceInfo.lastChecked を "${fetchedAt}" に更新すること。
- 本文プレーンテキストは 2,050文字以上を維持すること。

【既存イベント記事】
${ev.rawMd}

【抽出済みJSON (facts.json)】
${JSON.stringify(extracted, null, 2)}`;

    let updatedMd = (await callGemini(writePrompt, false)).trim();
    updatedMd = updatedMd.replace(/^```(?:markdown|md)?\r?\n/i, '').replace(/\r?\n```$/i, '').trim() + '\n';

    const mech = mechanicalCheck(updatedMd);
    if (!mech.ok) {
      recordHold(holds, `未来イベント更新(${ev.file})`, `機械チェック不合格: ${mech.errors.join(', ')}`);
      continue;
    }

    const checkResult = await aiFactCheck(sourceText, updatedMd);
    if (!checkResult.pass) {
      recordHold(
        holds,
        `未来イベント更新(${ev.file})`,
        `別AIファクトチェック不合格: ${(checkResult.issues || []).join(' / ')}`
      );
      continue;
    }

    fs.writeFileSync(ev.absPath, updatedMd, 'utf8');
    const targetRel = `src/content/articles/${ev.file}`;
    changedFiles.push(targetRel);
    console.log(`FUTURE_EVENT_UPDATED: ${targetRel} (${mech.chars} chars)`);
  }
}

function updateFrontmatterLastChecked(rawMd, fetchedAt, fallbackUrl = '') {
  const normalized = rawMd.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const parts = normalized.split(/^---\s*$/m);
  if (parts.length < 3) return rawMd;
  let fm = parts[1];
  if (/^\s*lastChecked:\s*["']?[0-9.\-]+["']?\s*$/m.test(fm)) {
    fm = fm.replace(/^(\s*lastChecked:\s*).*$/m, `$1"${fetchedAt}"`);
  } else if (/^sourceInfo:\s*$/m.test(fm)) {
    fm = fm.replace(/^(sourceInfo:\s*\n)/m, `$1  lastChecked: "${fetchedAt}"\n`);
  } else {
    const safeUrl = fallbackUrl || 'https://www.city.yokohama.lg.jp/';
    fm = `${fm.trimEnd()}\nsourceInfo:\n  lastChecked: "${fetchedAt}"\n  sources:\n    - label: "公式ホームページ"\n      url: "${safeUrl}"\n`;
  }
  return `---${fm}---${parts.slice(2).join('---')}`;
}

async function runStaleArticlesCheck(fetchedAt, holds, changedFiles) {
  const staleThresholdDays = 90;
  const maxPerRun = 2;
  const nowMs = Date.parse(`${todayJst('-')}T00:00:00+09:00`);

  const candidates = [];
  const files = fs
    .readdirSync(articlesDir)
    .filter((f) => f.endsWith('.md') && !f.startsWith('event-'))
    .sort();

  for (const f of files) {
    const absPath = path.join(articlesDir, f);
    const rawMd = fs.readFileSync(absPath, 'utf8');
    const fm = rawMd.split(/^---\s*$/m)[1] || '';
    const lastCheckedRaw = fm.match(/^\s*lastChecked:\s*["']?([0-9.\-]+)["']?\s*$/m)?.[1] || '';
    let staleDays = 9999;
    if (lastCheckedRaw) {
      const refStr = lastCheckedRaw.replace(/\./g, '-');
      const refMs = Date.parse(`${refStr}T00:00:00+09:00`);
      if (!Number.isNaN(refMs) && !Number.isNaN(nowMs)) {
        staleDays = Math.floor((nowMs - refMs) / (24 * 60 * 60 * 1000));
      }
    }
    if (staleDays >= staleThresholdDays) {
      const urls = extractArticleOfficialUrls(rawMd);
      if (urls.length > 0) {
        candidates.push({ file: f, absPath, rawMd, urls, staleDays, lastCheckedRaw });
      }
    }
  }

  candidates.sort((a, b) => b.staleDays - a.staleDays || a.file.localeCompare(b.file));
  const batch = candidates.slice(0, maxPerRun);
  console.log(`FRESHNESS_CHECK: Found ${candidates.length} stale/unchecked articles, processing ${batch.length}.`);

  for (const item of batch) {
    const slug = item.file.replace(/\.md$/, '');
    const runDir = path.join(rootDir, 'pipeline-runs', `freshness-check-${slug}`);
    const { sourceText, fetchedSources } = await fetchPages(item.urls, runDir);
    if (fetchedSources.length === 0) {
      console.warn(`FRESHNESS_CHECK [${slug}]: Could not fetch official URLs, skipping.`);
      continue;
    }

    const extractPrompt = `あなたは地域メディア「横浜日和」の厳格なファクトチェッカーです。
以下の「公式ページ原文」と「既存記事」を比較し、営業時間・入園料/料金・休園/休館日・アクセス・施設制度・廃止/移転など、読者のために記事内容を更新すべき明確な事実の変更点があるか判定してください。

厳格ルール:
- 原文に明記されていない項目・数値・日程は推測せず、必ず null を出力すること。
- 記事内の事実が公式ページと矛盾していない場合や、些細な言い回しの違いのみの場合は hasNewUpdate: false にすること。

出力JSONスキーマ:
{
  "hasNewUpdate": boolean,
  "summary": string | null,
  "facts": [
    {
      "topic": string,
      "detail": string | null,
      "sourceUrl": string
    }
  ]
}

【既存記事: ${item.file}】
${item.rawMd.slice(0, 4500)}

【公式ページ原文（取得日: ${fetchedAt}）】
${sourceText}`;

    const extracted = await callGemini(extractPrompt, true);
    fs.writeFileSync(
      path.join(runDir, 'facts.json'),
      JSON.stringify({ fetchedAt, sources: fetchedSources, ...extracted }, null, 2),
      'utf8'
    );

    if (!extracted.hasNewUpdate || !Array.isArray(extracted.facts) || extracted.facts.length === 0) {
      const touchedMd = updateFrontmatterLastChecked(item.rawMd, fetchedAt, fetchedSources[0]?.url);
      const mech = mechanicalCheck(touchedMd);
      if (mech.ok && touchedMd !== item.rawMd) {
        fs.writeFileSync(item.absPath, touchedMd, 'utf8');
        const targetRel = `src/content/articles/${item.file}`;
        changedFiles.push(targetRel);
        console.log(`FRESHNESS_VERIFIED_NO_CHANGES: ${targetRel} (updated lastChecked to ${fetchedAt})`);
      } else {
        console.log(`FRESHNESS_CHECK [${slug}]: NO_CHANGES`);
      }
      continue;
    }

    const writePrompt = `あなたは「横浜日和・旭便り」の編集者です。
以下の「既存記事」に対し、「抽出済みJSON（facts.json）」で検出された変更点だけを正確に反映して更新した完全なMarkdownファイル全文を出力してください。

厳格ルール:
- 出力はMarkdown本文（先頭の --- から始まるfrontmatterを含む）のみ。コードブロック(\`\`\`)で囲まないこと。
- facts.json にない数値・料金・営業時間・体験談は絶対に書かないこと。
- frontmatter の date と sourceInfo.lastChecked を "${fetchedAt}" に更新すること。
- 本文プレーンテキストは 2,050文字以上を維持すること。

【既存記事】
${item.rawMd}

【抽出済みJSON (facts.json)】
${JSON.stringify(extracted, null, 2)}`;

    let updatedMd = (await callGemini(writePrompt, false)).trim();
    updatedMd = updatedMd.replace(/^```(?:markdown|md)?\r?\n/i, '').replace(/\r?\n```$/i, '').trim() + '\n';
    updatedMd = updateFrontmatterLastChecked(updatedMd, fetchedAt, fetchedSources[0]?.url);

    const mech = mechanicalCheck(updatedMd);
    if (!mech.ok) {
      recordHold(holds, `鮮度ローテーション更新(${item.file})`, `機械チェック不合格: ${mech.errors.join(', ')}`);
      continue;
    }

    const checkResult = await aiFactCheck(sourceText, updatedMd);
    if (!checkResult.pass) {
      recordHold(
        holds,
        `鮮度ローテーション更新(${item.file})`,
        `別AIファクトチェック不合格: ${(checkResult.issues || []).join(' / ')}`
      );
      continue;
    }

    fs.writeFileSync(item.absPath, updatedMd, 'utf8');
    const targetRel = `src/content/articles/${item.file}`;
    changedFiles.push(targetRel);
    console.log(`FRESHNESS_UPDATED: ${targetRel} (${mech.chars} chars)`);
  }
}

async function runMonthlyOpenCloseUpdate(fetchedAt, holds, changedFiles) {
  const [yearStr, monthStr] = fetchedAt.split('.');
  const ymSlug = `${yearStr}${monthStr}`;
  const monthNum = Number(monthStr);
  const fileName = `news-openclose-${ymSlug}.md`;
  const targetRel = `src/content/articles/${fileName}`;
  const targetAbs = path.join(articlesDir, fileName);
  const exists = fs.existsSync(targetAbs);
  const existingMd = exists ? fs.readFileSync(targetAbs, 'utf8') : '';

  const runDir = path.join(rootDir, 'pipeline-runs', `openclose-${ymSlug}`);
  const { sourceText, fetchedSources } = await fetchPages(OFFICIAL_TARGETS, runDir);
  if (!sourceText || fetchedSources.length === 0) {
    console.log('OPENCLOSE_CHECK: Could not fetch official pages, skipping.');
    return;
  }

  const checkPrompt = `あなたは「横浜日和」の編集長です。
以下の「公式ページ原文」だけを読み、${yearStr}年${monthNum}月時点の横浜市内の「新規オープン・施設開業・閉店・閉館」に関する具体的な公式発表があるか確認してください。
${exists ? `既存記事（${fileName}）にまだ載っていない新しい開店・閉店情報がある場合のみ shouldUpdate: true にしてください。` : '確実な公式情報がある場合のみ shouldUpdate: true にしてください（該当なし・不明瞭な場合は false）。'}

出力JSONスキーマ:
{
  "shouldUpdate": boolean,
  "reason": string,
  "items": [{ "name": string, "type": "open" | "close", "area": string, "date": string, "summary": string }]
}

${exists ? `【既存記事: ${fileName}】\n${existingMd.slice(0, 3500)}\n` : ''}
【公式ページ原文】
${sourceText}`;

  const decision = await callGemini(checkPrompt, true);
  if (!decision.shouldUpdate || !Array.isArray(decision.items) || decision.items.length === 0) {
    console.log(`OPENCLOSE_CHECK (${fileName}): NO_CHANGES (${decision.reason || '新規発表なし'})`);
    return;
  }

  const usedImages = new Set(
    fs
      .readdirSync(articlesDir)
      .filter((f) => f.endsWith('.md'))
      .map((f) => {
        const m = fs.readFileSync(path.join(articlesDir, f), 'utf8').match(/^image:\s*"?([^"\r\n]+)"?/m);
        return m ? m[1].trim() : '';
      })
      .filter(Boolean)
  );
  const availablePhoto = EXISTING_PHOTOS.find((p) => !usedImages.has(p)) || EXISTING_PHOTOS[0];

  const writePrompt = `あなたは「横浜日和」のライター（writerId: "kenta"）です。
以下の「公式ページ原文」と抽出リストだけをもとに、月次まとめ記事「${fileName}」（${yearStr}年${monthNum}月号）のMarkdown全文（本文プレーンテキスト 3,000〜4,500文字）を作成${exists ? '・追記更新' : ''}してください。

厳格ルール:
1. 原文に記載のない店舗・日時・料金は絶対に書かない。
2. タイトルは「【${yearStr}年${monthNum}月号】横浜の新規オープン・閉店ニュースまとめ｜…」形式にすること。
3. category: "news", categoryLabel: "ニュース", tags: ["#ニュース", "#新規オープン", "#閉店", "#横浜"], isNew: true, writerId: "kenta" を必ず含めること。
4. Markdown比較表・エリア別整理・FAQ（2問）・まとめを含め、コードブロック(\`\`\`)で囲まずMarkdown全文のみ出力すること。
5. image は "${availablePhoto}" を使うこと（既存記事がある場合は既存記事の image を維持）。
6. sourceInfo.lastChecked は "${fetchedAt}" にすること。

【抽出アイテム】
${JSON.stringify(decision.items, null, 2)}

${exists ? `【既存記事】\n${existingMd}\n` : ''}
【公式ページ原文】
${sourceText}`;

  let md = (await callGemini(writePrompt, false)).trim();
  md = md.replace(/^```(?:markdown|md)?\r?\n/i, '').replace(/\r?\n```$/i, '').trim() + '\n';

  const mech = mechanicalCheck(md);
  if (!mech.ok) {
    recordHold(holds, `月次開店閉店まとめ(${fileName})`, `機械チェック不合格: ${mech.errors.join(', ')}`);
    return;
  }
  const fact = await aiFactCheck(sourceText, md);
  if (!fact.pass) {
    recordHold(holds, `月次開店閉店まとめ(${fileName})`, `別AIファクトチェック不合格: ${(fact.issues || []).join(' / ')}`);
    return;
  }

  fs.writeFileSync(targetAbs, md, 'utf8');
  changedFiles.push(targetRel);
  console.log(`OPENCLOSE_UPDATED: ${targetRel} (${mech.chars} chars)`);
}

async function main() {
  if (!API_KEY) {
    console.log('GEMINI_API_KEY is not set; skipping run.');
    setOutput('status', 'SKIPPED_NO_KEY');
    return;
  }

  const fetchedAt = todayJst('.');
  const holds = [];
  const changedFiles = [];

  if (MODE === 'official' || MODE === 'both') {
    await runOfficialUpdate(fetchedAt, holds, changedFiles);
  }
  if (MODE === 'openclose' || MODE === 'both') {
    await runMonthlyOpenCloseUpdate(fetchedAt, holds, changedFiles);
  }
  if (MODE === 'demand' || MODE === 'both') {
    await runDemandCreation(fetchedAt, holds, changedFiles);
  }
  if (MODE === 'events' || MODE === 'both') {
    await runFutureEventsCheck(fetchedAt, holds, changedFiles);
  }
  if (MODE === 'freshness' || MODE === 'both') {
    await runStaleArticlesCheck(fetchedAt, holds, changedFiles);
  }

  if (holds.length > 0) {
    const reportPath = path.join(rootDir, 'pipeline-runs', 'hold-report.md');
    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(
      reportPath,
      `# 自動更新・記事作成 公開保留レポート (${fetchedAt})\n\n${holds.join('\n')}\n`,
      'utf8'
    );
  }

  if (changedFiles.length > 0) {
    setOutput('status', 'PASS_CHANGED');
    setOutput('files', changedFiles.join(' '));
    setOutput('has_hold', holds.length > 0 ? 'true' : 'false');
  } else if (holds.length > 0) {
    setOutput('status', 'HOLD');
    setOutput('has_hold', 'true');
  } else {
    setOutput('status', 'NO_CHANGES');
    setOutput('has_hold', 'false');
  }
}

main().catch((err) => {
  const reportPath = path.join(rootDir, 'pipeline-runs', 'hold-report.md');
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, `# 自動更新 実行エラー (${todayJst('.')})\n\n- ${err.message}\n`, 'utf8');
  setOutput('status', 'HOLD');
  setOutput('has_hold', 'true');
  console.error('HOLD:', err.message);
  process.exit(0);
});
