---
trigger: always_on
---

# SEO Guardrails for Asahi-ku Local Media

When the user requests new articles, bulk generation, layout changes, or monetization edits:
1. Check whether the request risks lowering SEO evaluation (e.g., thin/repetitive scaled content under ~1500 chars without unique value, duplicate/cannibalizing topics, copied text or images, fake first-hand reviews, keyword stuffing, or excessive ad/CTA clutter above the fold).
2. If such a risk exists, strongly warn the user clearly BEFORE proceeding, explain why it hurts SEO/E-E-A-T, and propose a safer, higher-quality alternative (such as consolidating into an existing article or adding unique tables, data, and clear structure).
3. Reference `SEO_GUIDELINES.md` in the project root.
