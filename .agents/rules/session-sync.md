---
trigger: always_on
---

# セッション開始・エージェント交代時の自動同期ルール

本プロジェクト（`yokohama-biyori`）は **Antigravity** と **Muse Code** を交互に切り替えて運用するため、ユーザーから明示的な指示がなくても、新しい会話で作業を始める前に必ず以下を実行すること。

1. `git -C C:\Users\michi\dev\yokohama-biyori status --short` で未コミット変更がないか確認する
2. 競合がなければ `git -C C:\Users\michi\dev\yokohama-biyori pull --rebase`（または最新状態の確認）を行い、直近のコミット `git log -n 5 --oneline` を読んで他エージェントの直前作業を把握する
3. 作業完了時は必ず `check-article` / `npm run build` / `update-local-docs.mjs` を通した上で `git commit` & `git push` し、次のエージェントへ引き継げる状態にする
