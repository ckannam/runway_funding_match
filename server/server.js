'use strict';
// Live-research backend for the funder-match sites. One shared service for all schools.
// Static pages POST a firm name + school; Claude researches it and engine/score.js ranks
// that school's startups against it. Ephemeral — nothing is written back to the dataset.
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const Scorer = require(path.join(__dirname, '..', 'engine', 'score.js'));
const taxonomy = require(path.join(__dirname, '..', 'engine', 'taxonomy.json'));
const rubric = require(path.join(__dirname, '..', 'rubrics', 'v2.json'));
const { researchFirm } = require('./research');

const app = express();
app.use(express.json({ limit: '8kb' }));

// ── CORS — only the live Pages site + local dev ───────────────────────────────
const ALLOWED = /^https:\/\/ckannam\.github\.io$|^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
app.use((req, res, next) => {
  const origin = req.headers.origin || '';
  if (ALLOWED.test(origin)) res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  next();
});

// ── School data (lazy, cached) ────────────────────────────────────────────────
const scorer = Scorer.createScorer(rubric, taxonomy);
const startupsCache = {};
function loadStartups(school) {
  if (!/^[a-z0-9-]+$/.test(school)) return null; // guard against path traversal
  if (!(school in startupsCache)) {
    const p = path.join(__dirname, '..', 'schools', school, 'data', 'startups.json');
    startupsCache[school] = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
  }
  return startupsCache[school];
}

// ── In-memory job store + per-firm result cache (lost on restart) ──────────────
const jobs = {};
const resultCache = new Map();           // `${school}:${firm}` -> { result, exp }
const CACHE_TTL = 24 * 60 * 60 * 1000;   // 24h

// ── Simple per-IP rate cap + global in-flight cap ─────────────────────────────
const RATE = { max: 10, windowMs: 60 * 60 * 1000 }; // 10 research calls / IP / hour
const hits = new Map();
let inFlight = 0;
const MAX_INFLIGHT = 4;
function rateOk(ip) {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now > h.reset) { hits.set(ip, { n: 1, reset: now + RATE.windowMs }); return true; }
  if (h.n >= RATE.max) return false;
  h.n++; return true;
}

// Build the "how this firm fits" response for one school.
function matchFor(school, investor) {
  const startups = loadStartups(school);
  const ranked = scorer.rankStartups(startups, investor).slice(0, 8);
  return {
    firm: {
      name: investor.name, location: investor.location, stages: investor.stages,
      anySector: investor.anySector, primary: investor.primary, secondary: investor.secondary,
      note: investor.note, portfolio: investor.portfolio, researched: true, profileVerified: false,
    },
    matches: ranked.map(o => ({
      id: o.s.id, name: o.s.name, domains: o.s.domains, stage: o.s.stage,
      score: Number(o.x.score.toFixed(3)), tier: scorer.tier(o.x.score).label,
    })),
  };
}

async function runResearch(firm, school, jobId) {
  inFlight++;
  try {
    const investor = await researchFirm(firm, taxonomy);
    const result = matchFor(school, investor);
    resultCache.set(`${school}:${firm.toLowerCase()}`, { result, exp: Date.now() + CACHE_TTL });
    jobs[jobId] = { status: 'done', result };
  } catch (err) {
    jobs[jobId] = { status: 'error', error: err.message || 'Research failed' };
  } finally {
    inFlight--;
  }
}

// ── Routes ────────────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ ok: true, inFlight }));

// POST /api/research-firm  { firm, school } -> { jobId, cached? }
app.post('/api/research-firm', (req, res) => {
  const firm = (req.body && req.body.firm || '').trim();
  const school = (req.body && req.body.school || '').trim();
  if (!firm) return res.status(400).json({ error: 'firm is required' });
  if (!loadStartups(school)) return res.status(400).json({ error: 'unknown school' });

  const cached = resultCache.get(`${school}:${firm.toLowerCase()}`);
  if (cached && Date.now() < cached.exp) {
    const jobId = crypto.randomUUID();
    jobs[jobId] = { status: 'done', result: cached.result };
    return res.json({ jobId, cached: true });
  }

  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  if (!rateOk(ip)) return res.status(429).json({ error: 'rate limit — try again later' });
  if (inFlight >= MAX_INFLIGHT) return res.status(503).json({ error: 'busy — try again in a moment' });

  const jobId = crypto.randomUUID();
  jobs[jobId] = { status: 'running' };
  runResearch(firm, school, jobId); // fire-and-forget
  res.json({ jobId });
});

// GET /api/job/:jobId -> { status, result?, error? }
app.get('/api/job/:jobId', (req, res) => {
  const job = jobs[req.params.jobId];
  if (!job) return res.status(404).json({ error: 'job not found' });
  res.json(job);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`funder-match research server on :${PORT}`));

module.exports = { app };
