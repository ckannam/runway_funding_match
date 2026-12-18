# Live-research backend — design

**Date:** 2026-12-18 · **Status:** approved (approach A, Render) · built in `server/`

## Intent / why
Mirror the JHU tool's live research: when a visitor searches a firm that isn't in a
school's investor list, auto-research that firm and show basic fit against that school's
internal startups. Extends every page's usefulness to *any* investor, not just the
~30–50 we pre-loaded.

## Goals
- One shared backend service for all five schools (not one per school).
- `POST /api/research-firm {firm, school}` → `jobId`; `GET /api/job/:id` → poll result.
- Claude (`claude-opus-4-8` + `web_search_20260209`) researches the firm into our
  investor schema, then `engine/score.js` ranks the school's startups for it — identical
  scoring to the baked data.
- Cheap and safe to run on a public page: per-firm cache + a rate cap.

## Non-goals / anti-goals
- **No commit-back** (approach A): researched firms are ephemeral, shown to that visitor
  only, never written into the curated `schools/<id>/data/` — protects the hand-verified
  dataset and avoids a redeploy per search.
- No auth/accounts, no persistence across restarts (in-memory jobs + cache), no new UI
  in this cut (front-end "research this firm" affordance is a follow-up).

## Constraints
- Keys (`ANTHROPIC_API_KEY`) live in Render env, never in the static pages.
- CORS restricted to `ckannam.github.io` + localhost.
- Static sites stay on GitHub Pages; only this one service runs on Render.

## Approaches considered
- **A — ephemeral (chosen):** research → score → return; forget. Simplest, cheapest,
  keeps curated data clean.
- **B — commit-back (JHU's way):** persist researched firms into the dataset. Grows
  coverage but mixes AI-researched firms into curated data + redeploys per search. Deferred.

## How (decided)
- `server/` in this repo (Render root directory = `server/`); reuses `../engine/score.js`,
  `../engine/taxonomy.json`, `../rubrics/v2.json`, `../schools/<id>/data/startups.json`.
- Node/Express + `@anthropic-ai/sdk`. Async job pattern (research runs 10–30s via web search).
- `research.js`: Claude returns our investor schema (name, location, stages, check,
  primary/secondary from our taxonomy, portfolio with public sources), flagged
  `researched: true` / `profileVerified: false`.
- In-memory `jobs` + a per-firm+school result cache (24h TTL); per-IP rate cap.

## Left to the builder (follow-ups)
- Front-end: on a no-match search, offer "Research <firm> live" → poll → render a provisional
  result card marked "researched live · unverified".
- Optional: swap in-memory cache/jobs for Redis if multi-instance; opt-in commit-back (B).
