# NAD4Me — Content Engine

A single-file content-strategy engine built by **OBSOLETE** for **NAD4Me**
(a zero-caffeine, NAD+-powered "cellular energy" beverage — a dietary supplement).

Live week: **July 20–26, 2026**.

## What's here
- `index.html` — the whole engine (React 18 UMD + Babel Standalone, no build step).
- `api/studio.js` — The Strategist (streaming chat), Claude. **The compliance Claims Gate is baked into the system prompt.**
- `api/panel.js` — the Buyer Panel (4-persona focus group), Claude.

## Deploy (Vercel)
1. Import this **public** repo into Vercel (Hobby blocks private-repo deploys).
2. Set one Environment Variable: **`ANTHROPIC_API_KEY`**.
   - Optional overrides: `STUDIO_MODEL`, `PANEL_MODEL` (default `claude-sonnet-5`).
3. Deploy, then attach the subdomain (e.g. `nad4me.obsoleteai.co`) via Squarespace DNS → Vercel.

## Rules
- Keep this repo **clean** — `index.html` + `api/` only. No keys in the repo (it's public).
- **Compliance is load-bearing:** this engine is built to keep every claim inside the FDA/FTC safe-harbor. Never ship a red-line claim.
