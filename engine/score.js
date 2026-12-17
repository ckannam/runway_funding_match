'use strict';
// Rubric math only. Reads a rubric object (rubrics/*.json) and a taxonomy (engine/taxonomy.json).
// No school-specific names or data belong in this file.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Scorer = factory();
})(typeof self !== 'undefined' ? self : this, function () {

  function createScorer(rubric, taxonomy) {
    const W = rubric.weights, PR = rubric.portfolio, RUNG = rubric.stageRungs;
    const rung = s => (s in RUNG ? RUNG[s] : null);

    // Portfolio evidence: credit per portfolio company sharing the startup's domains.
    function portfolio(inv, s) {
      if (!inv.portfolio || !inv.portfolio.length) return null;
      const target = rung(s.stage) ?? 0;
      let credit = 0; const hits = [];
      for (const p of inv.portfolio) {
        const main = p.domains.includes(s.domains[0]);
        if (!p.domains.some(d => s.domains.includes(d))) continue;
        let w = PR.unknownStageCredit;
        const r = rung(p.stage);
        if (r != null) { const dist = Math.abs(r - target); w = PR.creditByStageDistance[Math.min(dist, PR.creditByStageDistance.length - 1)]; }
        if (!main) w *= PR.secondaryDomainMultiplier;
        credit += w; hits.push(p);
      }
      return { score: 1 - Math.exp(-credit / PR.K), credit, hits };
    }

    // Stage: how many rungs the firm's earliest stage sits from the startup's stage.
    function stage(inv, s) {
      const target = rung(s.stage) ?? 0;
      const rs = (inv.stages || []).map(rung).filter(r => r != null);
      if (!rs.length) return 0;
      const dist = Math.min(...rs.map(r => Math.max(0, r - target)));
      return rubric.stageCredit[String(dist)] ?? 0;
    }

    function check(inv) {
      if (!inv.check || inv.check.min == null) return rubric.unknownCheckCredit;
      for (const b of rubric.checkBands) if (b.maxMinCheck == null || inv.check.min <= b.maxMinCheck) return b.credit;
      return 0;
    }

    function sector(inv, s) {
      const C = rubric.sectorCredit;
      if (inv.anySector) return { s: C.anySector, shared: [] };
      const p = s.domains.filter(d => (inv.primary || []).includes(d));
      const q = s.domains.filter(d => (inv.secondary || []).includes(d));
      const val = p.includes(s.domains[0]) ? C.mainPrimary : p.length ? C.otherPrimary : q.length ? C.secondary : 0;
      return { s: val, shared: [...new Set([...p, ...q])] };
    }

    function fit(inv, s) {
      let P = portfolio(inv, s);
      if (P && !P.hits.length && rubric.statedWhenNoPortfolioHits) P = null;
      const sec = sector(inv, s), sc = 0.5 * stage(inv, s) + 0.5 * check(inv);
      const score = P
        ? W.portfolio * P.score + W.stageCheck * sc + W.sector * sec.s
        : Math.min(rubric.statedMax, (W.stageCheck * sc + W.sector * sec.s) / (W.stageCheck + W.sector));
      const homeDeals = (inv.portfolio || []).filter(p => p.homeDeal);
      return { inv, score, P, sc, stage: stage(inv, s), sec, homeDeals, basis: P ? 'portfolio' : 'stated' };
    }

    const relevant = r => r.sec.s > 0 || (r.P && r.P.hits.length);

    // Tie-aware ranking: equal scores (at tieDecimals) share a rank.
    // Order within a tie: backed a home startup, more portfolio hits, then name.
    function rank(results) {
      const k = Math.pow(10, rubric.tieDecimals ?? 2), rnd = x => Math.round(x * k) / k;
      const sorted = results.slice().sort((a, b) =>
        rnd(b.score) - rnd(a.score) ||
        (b.homeDeals.length > 0) - (a.homeDeals.length > 0) ||
        (b.P ? b.P.hits.length : 0) - (a.P ? a.P.hits.length : 0) ||
        a.inv.name.localeCompare(b.inv.name));
      let prev = null, r = 0;
      sorted.forEach((x, i) => { if (prev === null || rnd(x.score) !== prev) { r = i + 1; prev = rnd(x.score); } x.rank = r; x.tied = false; });
      sorted.forEach((x, i) => { x.tied = sorted.some((y, j) => j !== i && y.rank === x.rank); });
      return sorted;
    }

    function rankInvestors(investors, s, overrides) {
      const o = overrides || {}, hide = new Set(o.hideInvestors || []);
      let res = investors.filter(v => !hide.has(v.id)).map(v => fit(v, s)).filter(relevant);
      res = rank(res);
      const pins = (o.pins && o.pins[s.id]) || [];
      if (pins.length) res = [...pins.map(id => res.find(r => r.inv.id === id)).filter(Boolean).map(r => ({ ...r, pinned: true })), ...res.filter(r => !pins.includes(r.inv.id))];
      return res;
    }

    function rankStartups(startups, inv) {
      return startups.map(s => ({ s, x: fit(inv, s) })).filter(o => relevant(o.x))
        .sort((a, b) => b.x.score - a.x.score || a.s.name.localeCompare(b.s.name));
    }

    function tier(score) { return rubric.tiers.find(t => score >= t.min); }

    // Keyword sector matching against the taxonomy (used for uploads and untagged records).
    const RX = taxonomy ? Object.entries(taxonomy.domains).map(([k, d]) => [k, new RegExp(d.keywords.join('|'), 'i')]) : [];
    function inferDomains(text) { return RX.filter(([, re]) => re.test(text || '')).map(([k]) => k); }

    return { fit, rank, rankInvestors, rankStartups, tier, inferDomains, portfolio, stage, check, sector, rubric };
  }

  // ── PitchBook "Search Result Columns" investor export, parsed locally ──
  function parseCSV(t) { const rows = []; let row = [], cur = '', q = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c == '"') { if (t[i + 1] == '"') { cur += '"'; i++; } else q = false; } else cur += c; } else if (c == '"') q = true; else if (c == ',') { row.push(cur); cur = ''; } else if (c == '\n') { row.push(cur); rows.push(row); row = []; cur = ''; } else if (c != '\r') cur += c; } if (cur || row.length) { row.push(cur); rows.push(row); } return rows; }
  const PB_STAGE = { 'Angel (individual)': ['pre-seed'], 'Accelerator/Incubator': ['pre-seed'], 'Seed Round': ['seed'], 'Restart - Early VC': ['seed'], 'Early Stage VC': ['A', 'B'], 'Later Stage VC': ['B+'], 'Restart - Later VC': ['B+'] };
  const norm = n => n.toLowerCase().replace(/&/g, 'and').replace(/\b(ventures?|capital|partners|vc|management|llc|fund|the)\b/g, '').replace(/[^a-z0-9]/g, '');
  function ingestPitchBook(text, base, scorer) {
    const rows = parseCSV(text), H = rows.findIndex(r => r.some(c => /Investor ID/i.test(c)));
    if (H < 0) throw new Error('No "Investor ID" column found. Export a PitchBook investor search with Search Result Columns.');
    const h = rows[H].map(x => x.trim()), g = (r, n) => (r[h.indexOf(n)] || '').trim();
    const out = base.map(v => ({ ...v })), byName = new Map(out.map(v => [norm(v.name), v])); let merged = 0, added = 0;
    for (const r of rows.slice(H + 1)) {
      const name = g(r, 'Investors'); if (!name) continue;
      const stages = [...new Set(g(r, 'Preferred Investment Types').split(',').map(x => x.trim()).flatMap(t => PB_STAGE[t] || []))];
      const amt = g(r, 'Preferred Investment Amount').match(/([\d.]+)\s*-\s*([\d.]+)/);
      const doms = scorer.inferDomains(g(r, 'Preferred Verticals') + ',' + g(r, 'Preferred PitchBook Industry'));
      const ex = byName.get(norm(name));
      if (ex) {
        if (stages.length) ex.stages = stages; if (amt) ex.check = { min: +amt[1], max: +amt[2] };
        if (doms.length && !ex.anySector) { ex.primary = doms; ex.secondary = []; }
        ex.fromUpload = true; merged++;
      } else {
        if (!stages.length && !doms.length) continue;
        out.push({ id: 'upload-' + norm(name), name, location: g(r, 'HQ Location') || '—', stages: stages.length ? stages : ['seed'], check: amt ? { min: +amt[1], max: +amt[2] } : null,
          primary: doms, secondary: [], anySector: false, tags: [], note: (g(r, 'Description') || 'From your PitchBook export.').slice(0, 240), portfolio: [], fromUpload: true });
        added++;
      }
    }
    return { out, merged, added };
  }

  return { createScorer, parseCSV, ingestPitchBook };
});
