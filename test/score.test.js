'use strict';
const test = require('node:test'), assert = require('node:assert');
const { createScorer, ingestPitchBook } = require('../engine/score.js');
const rubric = require('../rubrics/v2.json'), taxonomy = require('../engine/taxonomy.json');
const S = createScorer(rubric, taxonomy);
const st = { id: 's', name: 'S', stage: 'pre-seed', domains: ['neuro', 'dh'] };
const inv = (o = {}) => ({ id: 'v', name: 'V', stages: ['pre-seed'], check: { min: 0.5 }, primary: ['neuro'], secondary: [], anySector: false, portfolio: [], ...o });

test('weights sum to 1', () => {
  const w = rubric.weights; assert.ok(Math.abs(w.portfolio + w.stageCheck + w.sector - 1) < 1e-9);
});

test('stated-only firm is capped at statedMax', () => {
  const r = S.fit(inv(), st);
  assert.strictEqual(r.basis, 'stated'); assert.strictEqual(r.score, rubric.statedMax);
});

test('portfolio math follows rubric v2', () => {
  const v = inv({ portfolio: [{ company: 'A', domains: ['neuro'], stage: 'pre-seed', source: 'https://x' }, { company: 'B', domains: ['dh'], stage: 'seed', source: 'https://x' }] });
  const r = S.fit(v, st);
  const credit = 1 + 0.75 * 0.5, p = 1 - Math.exp(-credit / 3);
  assert.ok(Math.abs(r.score - (0.55 * p + 0.30 * 1 + 0.15 * 1)) < 1e-9);
});

test('stage credit depends on the startup stage, not a fixed pre-seed', () => {
  const v = inv({ stages: ['seed'] });
  assert.strictEqual(S.stage(v, st), 0.5);
  assert.strictEqual(S.stage(v, { ...st, stage: 'seed' }), 1);
});

test('tiers match cutoffs', () => {
  assert.strictEqual(S.tier(0.8).label, 'Strong fit');
  assert.strictEqual(S.tier(0.79).label, 'Good fit');
  assert.strictEqual(S.tier(0.59).label, 'Possible fit');
});

test('equal scores share a rank; home backers lead within a tie', () => {
  const a = inv({ id: 'a', name: 'Alpha' }), b = inv({ id: 'b', name: 'Beta' });
  const c = inv({ id: 'c', name: 'Gamma', stages: ['A'], primary: [], secondary: ['neuro'] });
  const res = S.rankInvestors([c, b, a], st, {});
  assert.deepStrictEqual(res.map(r => r.inv.id), ['a', 'b', 'c']);
  assert.deepStrictEqual(res.map(r => r.rank), [1, 1, 3]);
  assert.ok(res[0].tied && res[1].tied && !res[2].tied);
  const home = { company: 'X', domains: ['ai'], stage: 'seed', source: 'https://x', homeDeal: { program: 'P', round: 'Seed' } };
  const z = inv({ id: 'z', name: 'Zeta', portfolio: [home] });
  const r2 = S.rank([S.fit(a, st), { ...S.fit(a, st), inv: z, homeDeals: [home] }]);
  assert.strictEqual(r2[0].inv.id, 'z'); assert.strictEqual(r2[0].rank, r2[1].rank);
});

test('pins and hides from overrides', () => {
  const a = inv({ id: 'a', name: 'A' }), b = inv({ id: 'b', name: 'B', primary: [], secondary: ['neuro'] });
  assert.strictEqual(S.rankInvestors([a, b], st, { pins: { s: ['b'] } })[0].inv.id, 'b');
  assert.strictEqual(S.rankInvestors([a, b], st, { hideInvestors: ['a'] }).length, 1);
});

test('taxonomy keyword matching', () => {
  assert.deepStrictEqual(S.inferDomains('Femtech, Digital Health').sort(), ['dh', 'women']);
  assert.deepStrictEqual(S.inferDomains('Mining'), []);
});

test('PitchBook export merges and adds firms', () => {
  const csv = 'Investor ID,Investors,Preferred Investment Types,Preferred Investment Amount,Preferred Verticals,Preferred PitchBook Industry,Description,HQ Location,Investments\n' +
    '1,V Ventures,Seed Round,0.5 - 2,HealthTech,,x,NYC,10\n2,New Fund,Accelerator/Incubator,,FemTech,,y,Boston,3\n';
  const { out, merged, added } = ingestPitchBook(csv, [inv()], S);
  assert.strictEqual(merged, 1); assert.strictEqual(added, 1);
  assert.deepStrictEqual(out[0].stages, ['seed']); assert.deepStrictEqual(out[1].primary, ['women']);
});

test('unrelated portfolio falls back to the stated basis', () => {
  const v = inv({ portfolio: [{ company: 'X', domains: ['ai'], stage: 'seed', source: 'https://x' }] });
  assert.strictEqual(S.fit(v, st).basis, 'portfolio'); // v2 default: off
  const loose = createScorer({ ...rubric, statedWhenNoPortfolioHits: true }, taxonomy);
  assert.strictEqual(loose.fit(v, st).basis, 'stated');
});
