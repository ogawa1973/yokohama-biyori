#!/usr/bin/env node
/**
 * 4-Stage Safe AI Automation Runner (for GitHub Actions & Local CLI)
 *   1. Grounding: Fetch official pages -> pipeline-runs/auto-official/source.txt
 *   2. Extract:   Extract new official facts into strict JSON (null for missing)
 *   3. Write:     Update target markdown strictly from facts.json + sourceInfo
 *   4. FactCheck: Separate Gemini call + mechanical check; HOLD on error (never push)
 */
import fs from 'node:fs';
import path from 'node:path';

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const GITHUB_OUTPUT = process.env.GITHUB_OUTPUT;
const rootDir = process.cwd();
const runDir = path.join(rootDir, 'pipeline-runs', 'auto-official');

const OFFICIAL_TARGETS = [
  { label: '横浜市旭区 公式ホームページ', url: 'https://www.city.yokohama.lg.jp/asahi/' },
  { label: 'GREEN×EXPO 2027 公式ウェブサイト', url: 'https://expo2027yokohama.or.jp/' },
  { label: 'よこはま動物園ズーラシア 公式サイト', url: 'https://www.hama-midorinokyokai.or.jp/zoo/zoorasia/' },
];

function setOutput(key, value) {
  if (GITHUB_OUTPUT) {
    fs.appendFileSync(GITHUB_OUTPUT, `${key}=${value}\n`, 'utf8');
  }
}

function todayJst() {
  const jst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  const y = jst.getUTCFullYear();
  const m = String(jst.getUTCMonth() + 1).padStart(2, '0');
  const d = String(jst.getUTCDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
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

async function callGemini(prompt, expectJson = false) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;
  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.2,
      ...(expectJson ? { responseMimeType: 'application/json' } : {}),
    },
  };
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(60000),
  });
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

function writeHold(reason) {
  fs.mkdirSync(runDir, { recursive: true });
  const reportPath = path.join(rootDir, 'pipeline-runs', 'hold-report.md');
  fs.writeFileSync(reportPath, `# 自動更新 公開保留レポート (${todayJst()})\n\n- **理由**: ${reason}\n`, 'utf8');
  setOutput('status', 'HOLD');
  setOutput('reason', reason.replace(/\r?\n/g, ' ').slice(0, 300));
  console.error('HOLD:', reason);
}

async function main() {
  if (!API_KEY) {
    console.log('GEMINI_API_KEY is not set; skipping run.');
    setOutput('status', 'SKIPPED_NO_KEY');
    return;
  }

  fs.mkdirSync(runDir, { recursive: true });
  const fetchedAt = todayJst();

  // 1. Grounding: Fetch official pages
  const chunks = [];
  const fetchedSources = [];
  for (const target of OFFICIAL_TARGETS) {
    try {
      const res = await fetch(target.url, {
        headers: { 'User-Agent': 'YokohamaBiyoriBot/1.0 (+https://yokohama-biyori.com)' },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const html = await res.text();
      const text = stripHtml(html).slice(0, 20000);
      chunks.push(`=== ${target.label} (${target.url}) ===\n${text}`);
      fetchedSources.push({ label: target.label, url: target.url });
    } catch (err) {
      console.warn(`Warn: failed to fetch ${target.url}: ${err.message}`);
    }
  }

  if (fetchedSources.length === 0) {
    writeHold('すべての公式ページの取得に失敗しました。');
    return;
  }

  const sourceText = chunks.join('\n\n');
  fs.writeFileSync(path.join(runDir, 'source.txt'), sourceText, 'utf8');

  // Read current news-latest-1.md and expo-7.md for comparison
  const newsPath = path.join(rootDir, 'src', 'content', 'articles', 'news-latest-1.md');
  const expo7Path = path.join(rootDir, 'src', 'content', 'articles', 'expo-7.md');
  const currentNews = fs.readFileSync(newsPath, 'utf8');
  const currentExpo7 = fs.existsSync(expo7Path) ? fs.readFileSync(expo7Path, 'utf8') : '';

  // 2. Extract: Strict JSON with null for anything missing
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
    console.log('NO_NEW_UPDATES');
    setOutput('status', 'NO_NEW_UPDATES');
    return;
  }

  const targetRel = path.join('src', 'content', 'articles', path.basename(extracted.targetFile));
  const targetAbs = path.join(rootDir, targetRel);
  if (!fs.existsSync(targetAbs)) {
    writeHold(`対象ファイルが見つかりません: ${targetRel}`);
    return;
  }
  const originalMd = fs.readFileSync(targetAbs, 'utf8');

  // 3. Write: Update article strictly from facts.json
  const writePrompt = `あなたは「横浜日和・旭便り」の編集者です。
以下の「既存記事」に対し、「抽出済みJSON（facts.json）」の事実だけを追加・更新した完全なMarkdownファイル全文を出力してください。

厳格ルール:
- 出力はMarkdown本文（先頭の --- から始まるfrontmatterを含む）のみ。コードブロック(\`\`\`)で囲まないこと。
- facts.json にない数値・日程・料金・体験談は絶対に書かないこと（null の項目は触れない）。
- frontmatter の date と sourceInfo.lastChecked を "${fetchedAt}" に更新すること。
- ライターの口調ルール（sakura/miwaは導入・まとめで親しみやすい生活者目線、kenta/takumiは客観的な表・チェックリスト中心）を守り、本文プレーンテキストは2,050文字以上を維持すること。

【既存記事】
${originalMd}

【抽出済みJSON (facts.json)】
${JSON.stringify(extracted, null, 2)}`;

  let updatedMd = (await callGemini(writePrompt, false)).trim();
  updatedMd = updatedMd.replace(/^```(?:markdown|md)?\r?\n/i, '').replace(/\r?\n```$/i, '').trim() + '\n';

  // Mechanical check
  const norm = updatedMd.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const parts = norm.split(/^---\s*$/m);
  const fm = parts[1] || '';
  const body = parts.slice(2).join('---');
  const plain = body.replace(/[#>*`\-|\[\]()]/g, '').replace(/\s+/g, '');

  if (!/sourceInfo:/m.test(fm) || !/lastChecked:/m.test(fm) || plain.length < 2001 || /null|undefined|TODO|TBD/i.test(body)) {
    writeHold(`機械チェック不合格 (chars=${plain.length}, hasSourceInfo=${/sourceInfo:/m.test(fm)})`);
    return;
  }

  // 4. Separate AI Fact-Check
  const factCheckPrompt = `あなたは厳格なファクトチェッカーです。
「公式ページ原文」と「更新後記事」を見比べ、以下の観点で検品してJSONのみで回答してください。

検品基準:
1. 更新後記事の「新しく追加・変更された数値・日程・料金・ルール」に、公式ページ原文にない捏造・誤記・矛盾がないか？
2. 虚偽の実体験（「昨日行った」等）が書かれていないか？

出力JSONスキーマ:
{
  "pass": boolean,
  "issues": string[]
}

【公式ページ原文】
${sourceText}

【更新後記事】
${updatedMd}`;

  const checkResult = await callGemini(factCheckPrompt, true);
  if (!checkResult.pass) {
    const reasons = (checkResult.issues || ['Fact-check failed']).join(' / ');
    writeHold(`別AIファクトチェックで矛盾・根拠不足を検出: ${reasons}`);
    return;
  }

  fs.writeFileSync(targetAbs, updatedMd, 'utf8');
  setOutput('status', 'PASS_UPDATED');
  setOutput('file', targetRel);
  console.log(`PASS_UPDATED: ${targetRel} (${plain.length} chars)`);
}

main().catch((err) => {
  writeHold(`実行エラー: ${err.message}`);
  process.exit(0);
});
