# AGENTS.md — 横浜日和（yokohama-biyori）共通開発・執筆ルール

> **【最優先・セッション開始時の自動実行ルール】**
> ユーザーが何も指示しなくても、新しいセッションで作業を始める前に必ず以下を実行して最新状態を確認すること：
> 1. `git status --short` でローカルの未コミット変更を確認する
> 2. 未コミットの競合がなければ `git pull --rebase` を実行し、リモート側の最新変更を取り込む
> 3. `git log -n 5 --oneline` を確認し、直前の変更（もう一方のエージェントが行った作業）を把握してから作業に入る

このファイルは **Muse Code** / **Antigravity** など、本リポジトリで作業するすべての AI コーディングエージェントが共通で守るプロジェクト規約です。詳細は [SEO_GUIDELINES.md](./SEO_GUIDELINES.md) および [SAFE_AI_PIPELINE.md](./SAFE_AI_PIPELINE.md) も参照してください。

---

## 1. サイト構成・技術スタック
- **フレームワーク**: Astro（静的サイト生成 / `output: "static"`, `trailingSlash: "always"`）
- **デプロイ先**: Cloudflare Pages（`https://yokohama-biyori.com/`）
- **トップレベル9カテゴリ**:
  1. `EXPO 2027`（`/expo-2027/`）
  2. `ニュース`（`/news/`）
  3. `おでかけ`（`/spot/`）
  4. `イベント`（`/events/`）
  5. `エンタメ鑑賞`（`/entertainment/`）
  6. `スポーツ観戦`（`/sports/`）
  7. `暮らし`（`/moving/`）
  8. `教育`（`/education/`）
  9. `歴史`（`/history/`）

---

## 2. 記事作成・編集の必須ルール
1. **文字数（読みごたえ基準）**: 新規記事作成・リライト時は、読みごたえを増やすため本文のプレーンテキストを **3,000〜6,000文字**（小見出し3〜5個程度で構成／システム最低基準は2,001文字以上）にし、作成・編集後に検証コマンドで `PASS` を確認すること。
2. **タイトル**: 丸数字（①②…）を使わず、**32〜42文字前後**に収め、検索される重要語・施設名・駅名を前半に配置すること。
3. **写真の重複・使い回し禁止（サイト全体・別ファイル名も不可）**: `src/content/articles/*.md` のアクティブ記事全体で、`image`（アイキャッチ）および本文中の写真が他記事と重複しないようにすること（**1記事＝1固有写真**）。同一写真・同一構図を別ファイル名や別解像度で保存して使い回すことも厳禁とし、必ず目視で既存画像と別写真であることを確認すること。
4. **実物写真と権利表記**:
   - Wikimedia Commons / 日本語 Wikipedia 等の **CC0 / Public domain / CC BY / CC BY-SA** のみ使用し、`Copyrighted free use` や `NC` / `ND` は除外する。
   - 必ず画像を目視確認し、記事の主題（施設・駅・エリア）と一致しない場合はイメージ注記または別写真へ差し替える。
   - キャプションに出典・著者（またはライセンス）を明記する。
   - **実物写真が得られない場合（消えた名所・将来構想等）**：フォトリアルな偽写真ではなく、**建築パース・ジオラマ模型風・イラスト調のAI再現イメージCG**を生成して本文中に配置し、キャプションに「※当時の資料・記録（または公式発表）をもとに作成した建築パース風AI再現イメージCGです（実物写真ではありません）」と必ず明記する（企業ロゴ・実在人物は入れない）。
5. **一次情報（`sourceInfo` / `spotInfo`）**: 公式サイト URL と最終確認日（`lastChecked`）をフロントマターに記載する。推測で店舗・価格・営業時間を作らない。
6. **検索キーワード・通称・表記ゆれの抜け防止（必須）**: 新規ページ・記事を作成する際は、正式名称だけでなく一般ユーザーが検索しやすい**通称・略称・ひらがな/カタカナ表記ゆれ・関連固有名詞**（例：`横浜日和` / `よこはまびより`、`GREEN×EXPO 2027` / `グリーンエキスポ2027` / `横浜万博` / `横浜花博`、`横浜・八景島シーパラダイス` / `シーパラ`、`横浜アリーナ` / `横アリ`、`横浜スタジアム` / `ハマスタ` 等）を、キーワード詰め込みにならない自然な文脈（`excerpt`・冒頭・Q&A・構造化データ `alternateName` 等）に必ず含めること。
7. **アフィリエイト・PR広告の掲載ルール（必須）**:
   - **1記事に多く置きすぎない**：広告・アフィリエイトリンクは記事末や関連案内枠に **1〜2件程度** に絞り、ファーストビューや本文中の過剰配置を避ける。
   - **表記と属性を徹底**：広告枠の上部に **「PR」**（または「広告」）を明記し、有料・成果報酬リンクには必ず **`rel="sponsored noopener noreferrer"`** を付与する。
8. **「味のある凝った独自記事」の執筆基準（必須）**:
   - **新規記事作成・リライト前には必ずローカル資料 `サイト管理/ai-writing-guide.md` を読んでから着手すること**（クラウド実行時は `scripts/auto-update-gemini.mjs` のプロンプトを適用）。
   - 公式サイトの案内を言い換えただけの平坦なまとめ記事は禁止し、必ず以下を盛り込むこと：
     1. **場面（シーン）が浮かぶ導入文**（一般論で始めない）
     2. **通な比較軸**（駐車場無料条件・時間帯別の混雑回避・雨の日動線・周辺はしご順路）や **数字・年表の裏にある背景の読み解き**
     3. **1段階ずらした一次情報検索**で掘り下げた具体的な固有名詞・エピソード
     4. **検索窓に打ち込まれる生々しい実務的FAQ**（事実ベースで回答）

---

## 3. URL・マップ・UI の技術規約
1. **末尾スラッシュ統一（必須）**:
   - `astro.config.mjs` が `trailingSlash: 'always'` のため、サイト内の内部リンクは必ず末尾 `/` 付きで記述する（例：`/articles/univ-1/`、`/education/`、`/spot/`）。
2. **マップ座標登録**:
   - 新規スポット・施設・学校・イベント・駅記事を追加したら、`src/data/articleCoords.ts` の `ARTICLE_COORDS` に正確な緯度・経度と場所ラベルを登録する。
3. **記事の削除・統合時**:
   - 旧 URL がある場合は `public/_redirects` に 301 リダイレクトを追記して 404 を防ぐ。
4. **カテゴリ一覧**:
   - 各カテゴリページは `src/components/GuideCategoryPage.astro` を使用し、サマリー表示時は **1行上限（PC 3列・タブレット 2列・スマホ 1列）** を維持する。
5. **Google Discover 対応（必須）**:
   - 公開ページは `src/layouts/BaseLayout.astro` にて `<meta name="robots" content="index, follow, max-image-preview:large" />` を出力すること（削除・上書き禁止）。
   - `src/pages/rss.xml.ts` で全記事の RSS 2.0 フィード（`/rss.xml`）を配信し、`BaseLayout.astro` から `<link rel="alternate" type="application/rss+xml" ...>` で参照すること。
   - 新規・更新記事のアイキャッチ画像（`image`）は原則 **横幅 1200px 以上の高解像度 JPEG/PNG/WebP（文字入れ過多・SVGサムネイルを避ける）** を使用すること。

---

## 4. ビルド・検証コマンド・検索エンジン通知（作業完了前に必ず実行）
PowerShell の場合：
```powershell
node scripts/safe-ai-pipeline.mjs check-article <slug> src/content/articles/<slug>.md
$env:ASTRO_TELEMETRY_DISABLED="1"; npm run build
node scripts/update-local-docs.mjs
```
- **IndexNow 自動送信**：`src/content/articles/**` または `src/pages/**` を変更して `main` へプッシュすると、[indexnow.yml](./.github/workflows/indexnow.yml) が [indexnow-submit.mjs](./scripts/indexnow-submit.mjs) を実行し、更新URLを IndexNow API（`public/cf1ffe242631daf4e7c0c0e59904d291.txt` 認証）へ自動通知する。全体一括通知が必要な場合のみ `node scripts/indexnow-submit.mjs --all` を実行する。
- **自動化ワークフロー運用・保守**：GitHub Actions（`weekly-seo-report.yml` / `safe-auto-update.yml` / `indexnow.yml`）の仕様確認・GSC/GA4連携・エラー修復ルールを扱う際は、ローカル資料 `サイト管理/automation-workflows.md` を参照すること。

---

## 5. Antigravity × Muse Code 併用時の運用ルール
- 作業開始前に必ず `git pull --rebase` で最新状態を取り込むこと。
- `src/data/articleCoords.ts` や `src/pages/*/index.astro` などの共通ファイルはコンフリクトしやすいため、両エージェントで同時に同一ファイルを編集しない。
- 作業単位ごとに必ずビルド成功を確認してからコミット・プッシュすること。
- 機密情報・APIキー・個人用認証情報をリポジトリ内に保存しないこと。
