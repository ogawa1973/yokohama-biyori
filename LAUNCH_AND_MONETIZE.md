# 横浜日和・旭便り（yokohama-biyori.com）公開・収益化ガイド

## 1. サイトをインターネットに公開する（Cloudflare Pages 無料枠の例）

Astro は静的HTMLとして `C:\Users\michi\dev\asahi-ku\dist` にビルドされるため、維持費ほぼゼロ（無料枠）で高速に公開できます。

### 方法A：フォルダをそのままアップロードして今すぐ公開（最速）
1. [Cloudflare](https://dash.cloudflare.com/) に無料アカウント登録・ログインします。
2. 左メニューの **「Workers & Pages」→「作成」→「Pages」→「アセットをアップロード」** を選びます。
3. プロジェクト名（例：`yokohama-biyori`）を入力し、`C:\Users\michi\dev\asahi-ku\dist` フォルダをドラッグ＆ドロップしてデプロイします。

### 方法B：GitHub 連携で自動更新（おすすめ）
1. GitHub にリポジトリを作成し、`C:\Users\michi\dev\asahi-ku` を `git push` します。
2. Cloudflare Pages で **「Git に接続」** を選び、ビルドコマンドに `npm run build`、出力ディレクトリに `dist` を指定します。
3. 以降は記事を追加して `git push` するたびに自動でサイトが更新されます。

---

## 2. 独自ドメイン（yokohama-biyori.com）を紐づける

1. Cloudflare Pages のプロジェクト画面で **「カスタムドメイン」→「カスタムドメインを設定」** をクリックし、`yokohama-biyori.com` を入力します。
2. 画面の指示に従い、ドメイン取得サービス側（お名前.com / ムームードメイン / Cloudflare Registrar 等）の DNS 設定（またはネームサーバー変更）を行います。
3. SSL（`https://`）が自動で有効になり、`https://yokohama-biyori.com` で公開されます。

---

## 3. Google サーチコンソール・アナリティクス（GA4）の設定

公開後、検索エンジンに見つけてもらうため以下を実施します。
1. **Google サーチコンソール**: `https://yokohama-biyori.com` を登録し、サイトマップ欄に **`https://yokohama-biyori.com/sitemap.xml`** を送信します。
2. **Google アナリティクス（GA4）**: 測定ID（`G-...`）を取得し、`src/data/monetizeConfig.ts` の `ga4Id` に貼り付けます。

---

## 4. 収益化（アドセンス・ASPアフィリエイト）の設定

1. **Google アドセンス**: 審査に申請し、発行されたパブリッシャーID（`ca-pub-...`）を `src/data/monetizeConfig.ts` の `adsenseClient` に貼り付けます。
2. **ASP（A8.net・もしもアフィリエイト等）**: 宿泊・引っ越し・教育ジャンルで提携したリンクURLを、`src/data/monetizeConfig.ts` の `ctaLinks`（`hotel` / `moving` / `education`）に貼り付けます。
   * URLを設定すると、記事末尾のボタンが自動で外部リンクになり、景品表示法に対応した「PR・広告」バッジと `rel="sponsored"` 属性が付与されます。

---

## 5. お問い合わせフォームの有効化

`src/pages/contact/index.astro` のフォームを実運用するには、無料のフォームサービス（Formspree や Google フォーム埋め込み等）の送信先URLを `action` 属性に設定してください。
