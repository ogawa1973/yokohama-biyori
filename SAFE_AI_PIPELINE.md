# Safe AI Publishing Pipeline（横浜日和・旭便り）

本業が多忙な中でも誤情報（ハルシネーション）を防ぎつつ自動運用を回すための、**「取得 → 抽出 → 生成 → 検品（ファクトチェック）」** 4段階パイプラインです。

## 4つの安全ルール

### 1. 必ず「公式ページの原文」をAIに渡す（グラウンディング）
* 自治体や公式サイトの原文を `node scripts/safe-ai-pipeline.mjs fetch <slug> <url1> [url2...]`（または検索結果の一次情報）で取得し、`pipeline-runs/<slug>/source.txt` に保存します。
* AIには「**この公式テキストに書かれている事実だけを使うこと**」を厳格に指示します。

### 2. 「情報抽出」と「記事執筆」の工程を分ける
* いきなり記事を書かせず、まず `pipeline-runs/<slug>/facts.json` へ構造化データとして事実だけを抽出します。
* **厳格ルール**: 原文に記載がない項目（料金、時間、休業日など）は**推測・補完せず必ず `null` と出力**します。
* 検証：`node scripts/safe-ai-pipeline.mjs validate-json <slug>`

### 3. 別のAIで「自動ファクトチェック」を挟む
* 記事執筆後、執筆とは別のサブエージェント（`research` 等）に **「元の公式テキスト（`source.txt`）」** と **「生成した記事（`.md`）」** の両方を渡し、矛盾や原文にない数値・ルールが混入していないか自動検品させます。
* **公開保留と通知**:
  * 機械チェック（`node scripts/safe-ai-pipeline.mjs check-article <slug> <mdPath>`）またはAIファクトチェックでエラーが出た記事は **絶対に `git push` せず公開を保留** し、`node scripts/safe-ai-pipeline.mjs log-hold <slug> "<理由>"` で `pipeline-runs/alerts.log` に記録して報告します。
  * 人間はエラー通知が出た時だけ確認します。

### 4. 「逃げ道」と「一次ソース」をテンプレートに組み込む
* 記事テンプレート（[src/pages/articles/[id].astro](file:///g:/マイドライブ/Antigravity/yokohama-biyori/src/pages/articles/[id].astro)）が全記事ページに以下を自動表示します：
  * **最終取得・確認日**（`sourceInfo.lastChecked` または `date`）
  * **参照した公式ページへの直接リンク**（`sourceInfo.sources` または `spotInfo.officialUrl`）
  * **注意書き・逃げ道**（「最新情報は必ず自治体・公式サイトへご確認ください」）
