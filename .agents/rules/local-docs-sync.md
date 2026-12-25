# Local Reference HTML Sync Rule

Whenever articles (`src/content/articles/*.md`), site routes, categories, writers, or automation workflows are added, edited, or deleted:
1. Run `node scripts/update-local-docs.mjs` to regenerate `article-stats.html`, refresh counts/dates in `site-overview.html`, and sync both files into `サイト管理/` (if present).
2. If site structure, routing, monetization, or automation settings changed, also update the corresponding sections in `site-overview.html` and copy it to `サイト管理/site-overview.html`.
3. Keep `site-overview.html`, `article-stats.html`, and `サイト管理/` local-only (never commit them to GitHub or place them in `public/` or `src/pages/`).
