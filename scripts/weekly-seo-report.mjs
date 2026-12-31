#!/usr/bin/env node
/**
 * Weekly SEO Analysis & Auto-Apply Runner (Sunday 09:00 JST)
 * - Checks article health (chars, sourceInfo, lastChecked freshness, SVG diagrams)
 * - If GSC_SERVICE_ACCOUNT_JSON is set, fetches last 28 days Search Console data
 *   (queries, pages, and high-impression / low-CTR title-improvement candidates)
 * - Calls Gemini for top 5 actionable SEO improvements, title rewrites, and safe auto-edits
 * - Validates each edit against site rules (2,001+ chars, sourceInfo, no placeholders) before writing
 * - Outputs GITHUB_OUTPUT (has_changes, files) for automatic commit & push
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const GSC_JSON = process.env.GSC_SERVICE_ACCOUNT_JSON;
const GSC_SITE = process.env.GSC_SITE_URL || 'sc-domain:yokohama-biyori.com';
const GITHUB_OUTPUT = process.env.GITHUB_OUTPUT;
const rootDir = process.cwd();
const articlesDir = path.join(rootDir, 'src', 'content', 'articles');

function setOutput(key, value) {
  if (GITHUB_OUTPUT) {
    fs.appendFileSync(GITHUB_OUTPUT, `${key}=${value}\n`, 'utf8');
  }
}

function todayJst(offsetDays = 0) {
  const jst = new Date(Date.now() + (9 * 60 + offsetDays * 24 * 60) * 60 * 1000);
  return `${jst.getUTCFullYear()}-${String(jst.getUTCMonth() + 1).padStart(2, '0')}-${String(jst.getUTCDate()).padStart(2, '0')}`;
}

function base64Url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function getGscAccessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64Url(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/webmasters.readonly',
      aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  );
  const signingInput = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  const signature = signer.sign(sa.private_key, 'base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const jwt = `${signingInput}.${signature}`;

  const res = await fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`OAuth token HTTP ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.access_token;
}

async function queryGsc(accessToken, dimensions, rowLimit = 25) {
  const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(GSC_SITE)}/searchAnalytics/query`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      startDate: todayJst(-28),
      endDate: todayJst(-1),
      dimensions,
      rowLimit,
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`GSC API HTTP ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.rows || [];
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
  const generationConfig = expectJson
    ? { temperature: 0.25, responseMimeType: 'application/json' }
    : { temperature: 0.3 };
  const attempt = async (modelName) => {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${API_KEY}`;
    return await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig,
      }),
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
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

function validateArticleText(raw) {
  const normalized = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const parts = normalized.split(/^---\s*$/m);
  if (parts.length < 3) return { ok: false, reason: 'frontmatter形式が不正です' };
  const fm = parts[1];
  const body = parts.slice(2).join('---');
  const plain = body.replace(/[#>*`\-|\[\]()]/g, '').replace(/\s+/g, '');
  if (plain.length < 2001) return { ok: false, reason: `文字数不足 (${plain.length}字 < 2001字)` };
  if (!/sourceInfo:/m.test(fm) || !/lastChecked:/m.test(fm)) {
    return { ok: false, reason: 'sourceInfo / lastChecked が不足しています' };
  }
  const forbidden = /(要確認|TODO|FIXME|TBD|〇〇|\[未定\])/i;
  if (forbidden.test(normalized)) {
    return { ok: false, reason: '未確定プレースホルダーを検出しました' };
  }
  return { ok: true, chars: plain.length };
}

function applySafeEdit(fileName, edit) {
  const safeName = path.basename(String(fileName || ''));
  if (!safeName.endsWith('.md')) return { applied: false, reason: '不正なファイル名' };
  const absPath = path.join(articlesDir, safeName);
  if (!fs.existsSync(absPath)) return { applied: false, reason: `ファイル不在: ${safeName}` };

  const original = fs.readFileSync(absPath, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const parts = original.split(/^---\s*$/m);
  if (parts.length < 3) return { applied: false, reason: 'frontmatter解析不可' };

  let fm = parts[1];
  let body = parts.slice(2).join('---');
  let changed = false;

  if (typeof edit.newTitle === 'string') {
    const cleanTitle = edit.newTitle.replace(/[①②③④⑤⑥⑦⑧⑨⑩\r\n]/g, '').replace(/"/g, '').trim();
    if (cleanTitle.length >= 18 && cleanTitle.length <= 52 && /^title:\s*/m.test(fm)) {
      fm = fm.replace(/^title:\s*.*$/m, `title: "${cleanTitle}"`);
      changed = true;
    }
  }

  if (typeof edit.newExcerpt === 'string') {
    const cleanExcerpt = edit.newExcerpt.replace(/[\r\n]/g, ' ').replace(/"/g, '').trim();
    if (cleanExcerpt.length >= 40 && cleanExcerpt.length <= 160 && /^excerpt:\s*/m.test(fm)) {
      fm = fm.replace(/^excerpt:\s*.*$/m, `excerpt: "${cleanExcerpt}"`);
      changed = true;
    }
  }

  if (typeof edit.appendSectionTitle === 'string' && typeof edit.appendSectionBody === 'string') {
    const secTitle = edit.appendSectionTitle.replace(/[\r\n#]/g, '').trim();
    const secBody = edit.appendSectionBody.trim();
    if (secTitle && secBody.length >= 80 && !body.includes(secTitle)) {
      body = `${body.trimEnd()}\n\n## ${secTitle}\n\n${secBody}\n`;
      changed = true;
    }
  }

  if (!changed) return { applied: false, reason: '適用できる有効な変更なし' };

  const updated = `---${fm}---${body.endsWith('\n') ? body : `${body}\n`}`;
  const check = validateArticleText(updated);
  if (!check.ok) return { applied: false, reason: check.reason };

  fs.writeFileSync(absPath, updated, 'utf8');
  return { applied: true, relPath: `src/content/articles/${safeName}`, chars: check.chars };
}

async function main() {
  const files = fs.readdirSync(articlesDir).filter((f) => f.endsWith('.md')).sort();
  const stats = files.map((file) => {
    const raw = fs.readFileSync(path.join(articlesDir, file), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
    const parts = raw.split(/^---\s*$/m);
    const fm = parts[1] || '';
    const body = parts.slice(2).join('---');
    const title = fm.match(/^title:\s*["']?(.+?)["']?\s*$/m)?.[1] || file;
    const area = fm.match(/^area:\s*["']?(.+?)["']?\s*$/m)?.[1] || '';
    const category = fm.match(/^category:\s*["']?(.+?)["']?\s*$/m)?.[1] || '';
    const isNew = /^isNew:\s*true\s*$/m.test(fm);
    const plain = body.replace(/[#>*`\-|\[\]()]/g, '').replace(/\s+/g, '');
    const hasSource = /sourceInfo:/m.test(fm) || /officialUrl:/m.test(fm);
    const lastCheckedRaw = fm.match(/^\s*lastChecked:\s*["']?([0-9.\-]+)["']?\s*$/m)?.[1] || '';
    const dateRaw = fm.match(/^date:\s*["']?([0-9.\-]+)["']?\s*$/m)?.[1] || '';
    const refDateStr = (lastCheckedRaw || dateRaw).replace(/\./g, '-');
    let staleDays = null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(refDateStr)) {
      const refMs = Date.parse(`${refDateStr}T00:00:00+09:00`);
      const nowMs = Date.parse(`${todayJst()}T00:00:00+09:00`);
      if (!Number.isNaN(refMs) && !Number.isNaN(nowMs)) {
        staleDays = Math.floor((nowMs - refMs) / (24 * 60 * 60 * 1000));
      }
    }
    const officialUrl =
      fm.match(/^\s*-\s*label:.*\n\s*url:\s*["']?(https?:\/\/[^\s"']+)["']?/m)?.[1] ||
      fm.match(/^\s*officialUrl:\s*["']?(https?:\/\/[^\s"']+)["']?\s*$/m)?.[1] ||
      '';
    const svgCount = (body.match(/\.svg\)/g) || []).length;
    const id = file.replace(/\.md$/, '');
    const url = `https://yokohama-biyori.com/articles/${id}/`;
    return {
      id,
      file,
      title,
      area,
      category,
      isNew,
      url,
      chars: plain.length,
      hasSource,
      lastChecked: lastCheckedRaw,
      staleDays,
      officialUrl,
      svgCount,
    };
  });

  const under5 = stats.filter((s) => s.chars < 2001);
  const noSource = stats.filter((s) => !s.hasSource);
  const noSvg = stats.filter((s) => s.svgCount === 0);
  const noLastChecked = stats.filter((s) => !s.lastChecked);
  const staleThresholdDays = 90;
  const staleArticles = stats
    .filter((s) => s.staleDays !== null && s.staleDays >= staleThresholdDays)
    .sort((a, b) => (b.staleDays ?? 0) - (a.staleDays ?? 0));
  const freshnessLines = [
    ...noLastChecked.slice(0, 5).map(
      (s) => `- [lastChecked未設定] ${s.id}: ${s.title}${s.officialUrl ? ` （公式: ${s.officialUrl}）` : ''}`
    ),
    ...staleArticles.slice(0, 10).map(
      (s) => `- [${s.staleDays}日経過 / 確認日:${s.lastChecked || '不明'}] ${s.id}: ${s.title}${s.officialUrl ? ` （公式: ${s.officialUrl}）` : ''}`
    ),
  ];
  const freshnessSection = freshnessLines.length
    ? freshnessLines.join('\n')
    : `（\`lastChecked\` 未設定および ${staleThresholdDays}日以上経過した記事はありません）`;

  let gscSection = '※ `GSC_SERVICE_ACCOUNT_JSON` 未設定のため Search Console データは未取得です。';
  let lowCtrSection = '※ Search Console API 連携後に自動で「高表示・低CTRページ」を抽出します。';
  let gscPromptData = '';
  if (GSC_JSON) {
    try {
      const sa = JSON.parse(GSC_JSON);
      const token = await getGscAccessToken(sa);
      const topQueries = await queryGsc(token, ['query'], 20);
      const topPages = await queryGsc(token, ['page'], 50);
      const qLines = topQueries.map(
        (r) => `- ${r.keys[0]}: clicks=${r.clicks}, imp=${r.impressions}, ctr=${(r.ctr * 100).toFixed(1)}%, pos=${r.position.toFixed(1)}`
      );
      const pLines = topPages.slice(0, 20).map(
        (r) => `- ${r.keys[0]}: clicks=${r.clicks}, imp=${r.impressions}, ctr=${(r.ctr * 100).toFixed(1)}%, pos=${r.position.toFixed(1)}`
      );

      // Extract high-impression / low-CTR pages for title optimization
      const lowCtrRows = topPages
        .filter((r) => r.impressions >= 10 && r.ctr < 0.04)
        .sort((a, b) => b.impressions - a.impressions)
        .slice(0, 10);
      const lowCtrLines = lowCtrRows.map(
        (r) => `- ${r.keys[0]}: imp=${r.impressions}, clicks=${r.clicks}, ctr=${(r.ctr * 100).toFixed(1)}%, pos=${r.position.toFixed(1)}`
      );
      lowCtrSection = lowCtrLines.length
        ? lowCtrLines.join('\n')
        : '（現在、高表示・低CTRの該当ページはありません／データ蓄積中）';

      gscSection = `取得期間: 過去28日間（${todayJst(-28)} 〜 ${todayJst(-1)}）\n\n### 上位クエリ（最大20件）\n${qLines.length ? qLines.join('\n') : '（データ蓄積中）'}\n\n### 上位ページ（最大20件）\n${pLines.length ? pLines.join('\n') : '（データ蓄積中）'}`;
      gscPromptData = `\n【Search Console 過去28日データ】\n${gscSection}\n\n【高表示・低CTR（タイトル改善候補）】\n${lowCtrSection}\n`;
    } catch (err) {
      gscSection = `⚠️ Search Console API 取得エラー: ${err.message}`;
    }
  }

  let aiAdvice = '（`GEMINI_API_KEY` 未設定のため機械集計のみ出力）';
  const appliedEdits = [];
  const skippedEdits = [];
  const changedFiles = [];

  if (API_KEY) {
    const summaryText = stats
      .map((s) => `- ${s.file}: ${s.chars}字 | source=${s.hasSource} | svg=${s.svgCount} | ${s.title}`)
      .join('\n');
    try {
      const rawJson = await callGemini(
      `あなたは地域メディア「横浜日和」のSEO運用アナリスト兼編集者です。
本日（${todayJst()}）時点で、以下の全${stats.length}記事のステータス・Search Console データをもとに、以下の出力JSONスキーマに従って「改善提案」と「そのまま安全に自動適用できる改善案（最大3記事）」を作成してください。

厳格ルール:
- 事実・数値・料金・営業時間・日程を新たに捏造しないこと（既存の事実・構造の整理、タイトル前半への駅名・年号・重要語配置、読みやすい要約・FAQ整理のみ行う）。
- newTitle は丸数字（①②…）を使わず32〜42文字前後に収めること。
- 記事本文の合計文字数は2,001文字以上を維持すること。

出力JSONスキーマ:
{
  "reportMarkdown": "### 1. 今週の改善優先 TOP5\\n...\\n### 2. タイトル前半改善案（駅名・数字・最新年号の挿入）\\n...",
  "autoEdits": [
    {
      "file": "example.md",
      "reason": "改善理由",
      "newTitle": "32〜42文字前後の改善後タイトル（変更しない場合はnull）",
      "newExcerpt": "抜粋改善案（変更しない場合はnull）",
      "appendSectionTitle": "追記する見出し（不要ならnull）",
      "appendSectionBody": "追記する本文（不要ならnull、既存事実の整理のみ）"
    }
  ]
}

- 5分未満（2,001字未満）: ${under5.length}件
- 一次ソース未明記: ${noSource.length}件
- lastChecked未設定: ${noLastChecked.length}件
- 最終確認から${staleThresholdDays}日以上経過: ${staleArticles.length}件
- 本文SVG図解なし: ${noSvg.length}件
${gscPromptData}
【鮮度アラート（確認日未設定・90日以上経過の更新候補）】
${freshnessSection}

【全記事一覧】
${summaryText}`,
        true
      );
      const parsed = JSON.parse(rawJson);
      aiAdvice = parsed.reportMarkdown || '（レポート生成なし）';

      if (Array.isArray(parsed.autoEdits)) {
        for (const edit of parsed.autoEdits.slice(0, 3)) {
          const res = applySafeEdit(edit.file, edit);
          if (res.applied) {
            changedFiles.push(res.relPath);
            appliedEdits.push(`- ✅ \`${res.relPath}\` (${res.chars}字): ${edit.reason || 'SEO改善適用'}`);
          } else {
            skippedEdits.push(`- ⏭️ \`${edit.file || 'unknown'}\`: ${res.reason}`);
          }
        }
      }
    } catch (err) {
      // Gemini障害（503等）でレポート全体を落とさない。GSCデータのみで発行し、次回実行でAI提案を再取得する。
      aiAdvice = `（Gemini API エラーのためAI提案は次回に持ち越し：${err.message}）`;
      console.error('Gemini call failed, publishing report without AI advice:', err.message);
    }
  }

  const executionSection = [
    ...(appliedEdits.length ? ['### 自動適用済み（コミット＆プッシュ対象）', ...appliedEdits] : ['### 自動適用済み', '- （今回の自動適用はありません）']),
    ...(skippedEdits.length ? ['', '### スキップ（安全チェック等）', ...skippedEdits] : []),
  ].join('\n');

  const report = `# 週次SEO分析＆自動改善レポート（${todayJst()}）

## サイト全体ヘルスチェック
* **総記事数**: ${stats.length} 記事
* **5分未満（2,001字未満）**: ${under5.length} 記事
* **一次ソース未設定**: ${noSource.length} 記事
* **lastChecked未設定**: ${noLastChecked.length} 記事
* **最終確認から${staleThresholdDays}日以上経過**: ${staleArticles.length} 記事
* **本文SVG図解なし**: ${noSvg.length} 記事

## 鮮度アラート（更新候補TOP10・公式サイト確認推奨）
${freshnessSection}

## Google Search Console データ
${gscSection}

### 高表示・低CTRページ（タイトル改善候補）
${lowCtrSection}

## 今週のAI改善提案（TOP5・タイトル改善）
${aiAdvice}

## 自動改善の実施結果
${executionSection}
`;

  const outPath = path.join(rootDir, 'pipeline-runs', 'weekly-seo-report.md');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, report, 'utf8');
  console.log('Generated:', outPath);

  if (changedFiles.length > 0) {
    setOutput('has_changes', 'true');
    setOutput('files', changedFiles.join(' '));
  } else {
    setOutput('has_changes', 'false');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
