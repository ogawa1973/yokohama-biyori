#!/usr/bin/env node
/**
 * 手元で手軽に Google Search Console (GSC) データを取得するスクリプト
 * 使い方:
 *   npm run gsc          # 過去7日分を取得して pipeline-runs/gsc-latest.md に保存
 *   npm run gsc -- 28    # 過去28日分を取得
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();

function loadDotEnv() {
  const envPath = path.join(rootDir, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadDotEnv();

const daysArg = Number(process.argv[2]);
const DAYS = Number.isFinite(daysArg) && daysArg > 0 ? Math.floor(daysArg) : 7;
const GSC_SITE = process.env.GSC_SITE_URL || 'sc-domain:yokohama-biyori.com';

function loadServiceAccount() {
  const keyFile = process.env.GSC_KEY_FILE;
  if (keyFile) {
    const resolved = path.isAbsolute(keyFile) ? keyFile : path.join(rootDir, keyFile);
    if (!fs.existsSync(resolved)) {
      throw new Error(`GSC_KEY_FILE が見つかりません: ${resolved}`);
    }
    return JSON.parse(fs.readFileSync(resolved, 'utf8'));
  }
  const rawJson = process.env.GSC_SERVICE_ACCOUNT_JSON;
  if (rawJson) {
    return JSON.parse(rawJson);
  }
  return null;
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

async function getAccessToken(sa) {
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
  const signature = base64Url(signer.sign(sa.private_key));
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

async function queryGsc(accessToken, startDate, endDate, dimensions, rowLimit = 50) {
  const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(GSC_SITE)}/searchAnalytics/query`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ startDate, endDate, dimensions, rowLimit }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`GSC API HTTP ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.rows || [];
}

async function main() {
  const sa = loadServiceAccount();
  if (!sa) {
    console.error('[GSC未設定] .env（Git管理外）に以下のいずれかを設定してください:');
    console.error('  GSC_KEY_FILE=C:\\path\\to\\service-account.json');
    console.error('  GSC_SERVICE_ACCOUNT_JSON={"type":"service_account",...}');
    process.exit(1);
  }

  const startDate = todayJst(-DAYS);
  const endDate = todayJst(-1);
  const token = await getAccessToken(sa);

  const [queries, pages] = await Promise.all([
    queryGsc(token, startDate, endDate, ['query'], 50),
    queryGsc(token, startDate, endDate, ['page'], 50),
  ]);

  const ctrCandidates = [...pages]
    .filter((r) => r.impressions >= 10 && r.ctr < 0.03)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 15);

  const lines = [
    `# GSC 検索パフォーマンスレポート（${startDate} 〜 ${endDate}）`,
    `対象プロパティ: \`${GSC_SITE}\``,
    '',
    '## 上位クエリ（最大50件）',
    '| クエリ | クリック | 表示回数 | CTR | 平均順位 |',
    '| :--- | ---: | ---: | ---: | ---: |',
    ...queries.map(
      (r) =>
        `| ${r.keys[0]} | ${r.clicks} | ${r.impressions} | ${(r.ctr * 100).toFixed(2)}% | ${r.position.toFixed(2)} |`
    ),
    '',
    '## 上位ページ（最大50件）',
    '| URL | クリック | 表示回数 | CTR | 平均順位 |',
    '| :--- | ---: | ---: | ---: | ---: |',
    ...pages.map(
      (r) =>
        `| ${r.keys[0]} | ${r.clicks} | ${r.impressions} | ${(r.ctr * 100).toFixed(2)}% | ${r.position.toFixed(2)} |`
    ),
    '',
    '## 高表示・低CTR 改善候補（表示10回以上 & CTR 3%未満）',
    '| URL | クリック | 表示回数 | CTR | 平均順位 |',
    '| :--- | ---: | ---: | ---: | ---: |',
    ...ctrCandidates.map(
      (r) =>
        `| ${r.keys[0]} | ${r.clicks} | ${r.impressions} | ${(r.ctr * 100).toFixed(2)}% | ${r.position.toFixed(2)} |`
    ),
  ];

  const outDir = path.join(rootDir, 'pipeline-runs');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'gsc-latest.md');
  fs.writeFileSync(outPath, lines.join('\n') + '\n', 'utf8');

  console.log(lines.join('\n'));
  console.log(`\n保存先: ${outPath}`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
