# HANDOFF.md — Antigravity ↔ Muse Code 引き継ぎメモ

最終更新: 2026-12-29（Antigravity セッションより）

---

## 1. 方針決定事項（横浜全域化・UX設計）

1. **完全な横浜全域メディアへの転換**
   - 従来の旭区中心から、**横浜全域対応**へ完全に舵を切った。
   - 競合ベンチマークとして「はまこれ横浜（`hamakore.yokohama`）」を調査し、横浜全域の定番まとめ（夜景・お土産・初詣など）と一次情報ベースの比較表・実用情報（料金・営業時間・休止状況）を強化する方針。
2. **トップページとエリア導線の設計方針**
   - 横浜市は移動圏が狭く、各カテゴリページ（`GuideCategoryPage.astro`）にすでに `YokohamaAreaMap`（横浜エリアマップ）が組み込まれている。
   - そのため、トップページに「エリア別ブロック」は置かず、**「目的（9カテゴリ / 話題のタグ）」→「カテゴリページ内のマップで場所を探す」** という2ステップ導線を維持する。
   - 一時的に検証した `/area/` ページは廃止し、`public/_redirects` で `/area`・`/area/` → `/spot/`（301）へリダイレクト設定済み。

---

## 2. 本セッションで実施した変更内容

### A. UI・文言の横浜全域化 & ナビ改善（`4725b74`）
- `src/components/Header.astro`:
  - PC版メニュー（`.nav-link`）の文字サイズを `0.77rem` → **`0.9rem`（`font-weight: 600`、`gap: 15px`）** へ拡大（1140px以下は `0.84rem` / `gap: 11px`）。
  - 自宅登録・記事検索の placeholder を横浜駅・みなとみらい基準へ変更。
- `src/components/SeasonalCalendar.astro`:
  - 「季節でめぐる 旭区・横浜 旬カレンダー」→ **「季節でめぐる 横浜 旬カレンダー」** へ刷新。
- `src/components/EditorialPicks.astro`:
  - 編集部連載コメントの旭区・相鉄線限定表現を横浜全域視点へ調整。
- `src/data/asahiData.ts`:
  - `LOCAL_TAGS` の `#二俣川` → `#横浜駅` に変更（8タグすべて7〜28件の記事にヒットすることを確認済み）。

### B. 定番まとめ記事の強化・新規作成（`4725b74`, `a122015`）
- `src/content/articles/news-20261229-hatsumode.md`（既存記事を拡充・2,981文字 `PASS`）:
  - **大本山總持寺（鶴見区）** を追加し「7選 → 8選」へ拡大。
  - 伊勢山皇大神宮・横濱関帝廟・横濱媽祖廟の年末年始参拝時間と公式URL（富岡八幡宮URL修正含む）を反映。
- `src/content/articles/yokohama-41.md`（新規・3,291文字 `PASS`）:
  - 『【横浜の夜景・展望スポット完全比較】無料〜有料おすすめ10選＆営業時間』
  - 横浜ランドマークタワー69F「スカイガーデン」一時休止（2028年以降再開予定）、旧オークウッドスイーツからリブランドされた **「OMO5横浜馬車道」46F（無料・〜22:00）**、**横浜市庁舎3F市民ラウンジ（無料）** 等を反映。
  - アイキャッチ: `/images/yokohama-night-view.jpg`（Wikimedia Commons / akumach / CC BY 2.0 / 1280px）
  - `src/data/articleCoords.ts`: `'yokohama-41'` 登録済み。
- `src/content/articles/yokohama-42.md`（新規・3,178文字 `PASS`）:
  - 『【横浜の定番お土産おすすめ7選】横浜駅・新横浜で買える人気銘菓＆日持ち比較』
  - 崎陽軒（真空パックシウマイ）・ありあけ横濱ハーバー・霧笛楼・バニラビーンズ・横浜かをり・馬車道十番館・洋菓子フランセ（横濱ミルフィユ）を一次情報ベースで比較。
  - アイキャッチ: `/images/yokohama-souvenir-kiyoken.jpg`（Wikimedia Commons / Qurren / CC BY-SA 3.0 / 4576×3438）
  - `src/data/articleCoords.ts`: `'yokohama-42'` 登録済み。

### C. Reader Reaction × 話題のタグ 自動連動（`5ad2638`）
- `src/worker.js`:
  - `GET /api/votes/summary` を追加（Cloudflare KV の `votes:*` を集計して `{ counts, configured }` を返却）。
  - KV 負荷軽減のため 300秒キャッシュ（`cache:votes_summary_v1`）を実装し、`POST /api/votes` 時にキャッシュを削除。
- `src/pages/index.astro`:
  - `/api/votes/summary` を取得し、汎用タグ（`#横浜` `#おでかけ` 等）を除外した上で投票上位タグを「話題のタグ」先頭に自動配置（未投票時・ローカル時は `LOCAL_TAGS` をそのまま表示）。
  - 検索・タグ絞り込み結果に `👍 X ✨ Y` バッジを表示。

---

## 3. 現在のリポジトリ状態（確認済み）

- 最新コミット（`6de0b41`）まで `main` ブランチにプッシュ済み。
- `npm run build`: **190ページ** ビルド成功。
- `node scripts/update-local-docs.mjs`: `total: 174`, `over5: 174`（全記事2,001文字以上クリア）。

---

## 4. 次の作業候補（Muse Code 向け）

1. **横浜全域の定番まとめ・ピラー記事の追加**
   - 横浜の大型商業施設比較（横浜駅・みなとみらい・郊外モール）
   - 横浜の桜・お花見スポット完全ガイド（2027年春向け）
   - 横浜中華街の食べ歩き・ランチ・食べ放題ガイド
2. **運用の注意点**
   - `AGENTS.md` および `SEO_GUIDELINES.md` に従い、新規記事は **2,001文字以上**、**1280px以上の固有実物写真**、**`articleCoords.ts` 登録**、**内部リンク末尾 `/` 統一**、**`check-article` / `npm run build` / `update-local-docs.mjs`** を必ず実行すること。
