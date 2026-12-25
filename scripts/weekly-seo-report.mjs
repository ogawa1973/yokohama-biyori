#!/usr/bin/env node
/**
 * Weekly SEO Analysis Runner (Sunday 09:00 JST)
 * Checks article health (chars, sourceInfo, SVG diagrams) + optional Search Console data,
 * asks Gemini for top 5 actionable SEO improvements, and writes pipeline-runs/weekly-seo-report.md
 * for GitHub Issue notification.
 */
import fs from 'node:fs';
import path from 'node:path';

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const rootDir = process.cwd();
const articlesDir = path.join(rootDir, 'src', 'content', 'articles');

function todayJst() {
  const jst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return `${jst.getUTCFullYear()}.${String(jst.getUTCMonth() + 1).padStart(2, '0')}.${String(jst.getUTCDate()).padStart(2, '0')}`;
}

async function callGemini(prompt) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.3 },
    }),
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

async function main() {
  const files = fs.readdirSync(articlesDir).filter((f) => f.endsWith('.md')).sort();
  const stats = files.map((file) => {
    const raw = fs.readFileSync(path.join(articlesDir, file), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
    const parts = raw.split(/^---\s*$/m);
    const fm = parts[1] || '';
    const body = parts.slice(2).join('---');
    const title = fm.match(/^title:\s*["']?(.+?)["']?\s*$/m)?.[1] || file;
    const plain = body.replace(/[#>*`\-|\[\]()]/g, '').replace(/\s+/g, '');
    const hasSource = /sourceInfo:/m.test(fm) || /officialUrl:/m.test(fm);
    const svgCount = (body.match(/\.svg\)/g) || []).length;
    return { file, title, chars: plain.length, hasSource, svgCount };
  });

  const under5 = stats.filter((s) => s.chars < 2001);
  const noSource = stats.filter((s) => !s.hasSource);
  const noSvg = stats.filter((s) => s.svgCount === 0);

  let aiAdvice = '（`GEMINI_API_KEY` 未設定のため機械集計のみ出力）';
  if (API_KEY) {
    const summaryText = stats
      .map((s) => `- ${s.file}: ${s.chars}字 | source=${s.hasSource} | svg=${s.svgCount} | ${s.title}`)
      .join('\n');
    aiAdvice = await callGemini(
      `あなたは地域メディア「横浜日和・旭便り」のSEOアナリストです。
以下の全${stats.length}記事のステータスをもとに、今週優先して取り組むべき **改善TOP5（具体的な記事ID・理由・改善アクション）** をMarkdown形式で簡潔に提案してください。

- 5分未満（2,001字未満）: ${under5.length}件
- 一次ソース未明記: ${noSource.length}件
- 本文SVG図解なし: ${noSvg.length}件

【記事一覧】
${summaryText}`
    );
  }

  const report = `# 週次SEO分析レポート（${todayJst()}）

## サイト全体ヘルスチェック
* **総記事数**: ${stats.length} 記事
* **5分未満（2,001字未満）**: ${under5.length} 記事
* **一次ソース未設定**: ${noSource.length} 記事
* **本文SVG図解なし**: ${noSvg.length} 記事

## 今週のAI改善提案 TOP5
${aiAdvice}
`;

  const outPath = path.join(rootDir, 'pipeline-runs', 'weekly-seo-report.md');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, report, 'utf8');
  console.log('Generated:', outPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
