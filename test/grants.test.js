'use strict';
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path'), yaml = require('js-yaml');
const { evaluateGrant } = require('../engine/grants.js');
const ROOT = path.join(__dirname, '..');

// golden is the Python evaluator's status matrix. Regenerate after any grant-data change:
//   npm run golden   (research/grants/gen_golden.py)
const golden = JSON.parse(fs.readFileSync(path.join(ROOT, 'test', 'grants.golden.json'), 'utf8'));
const load = (sid, f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'schools', sid, 'data', f), 'utf8'));
const uni = sid => (yaml.load(fs.readFileSync(path.join(ROOT, 'schools', sid, 'config.yaml'), 'utf8')).grants || {}).university || '';

test('grants.js engine matches the Python evaluator across every school/startup/grant', () => {
  let cells = 0;
  for (const sid of Object.keys(golden)) {
    const grants = load(sid, 'grants.json'), profiles = load(sid, 'grant_profiles.json');
    const ctx = { university: uni(sid) };
    for (const [name, expected] of Object.entries(golden[sid])) {
      const answers = profiles[name];
      assert.ok(answers, `${sid}: missing profile for ${name}`);
      for (const g of grants) {
        const got = evaluateGrant(g, answers, ctx).status;
        assert.strictEqual(got, expected[g.id], `${sid} · ${name} · ${g.id}`);
        cells++;
      }
    }
  }
  assert.ok(cells >= 3000, `expected 3000+ comparisons, got ${cells}`);
});

test('README spot checks', () => {
  const run = (sid, startup, gid) => {
    const g = load(sid, 'grants.json').find(x => x.id === gid);
    assert.ok(g, `${sid}: grant ${gid} not found`);
    return evaluateGrant(g, load(sid, 'grant_profiles.json')[startup], { university: uni(sid) }).status;
  };
  assert.strictEqual(run('columbia-ctv', 'Zip Therapeutics', 'bcu_tap'), 'likely');
  assert.strictEqual(run('ucsf-catalyst', 'Immunectra', 'nmss'), 'eligible');
  assert.strictEqual(run('querrey', 'NylaNova', 'nih_sbir'), 'ineligible');
  assert.strictEqual(run('cornell-runway', 'Custos', 'nsf_sbir'), 'conditional');
});

test('engine never filters and worst-status-wins ordering holds', () => {
  const { RANK } = require('../engine/grants.js');
  assert.deepStrictEqual(RANK, { eligible: 0, likely: 1, conditional: 2, ineligible: 3 });
  // a failed rule forces ineligible regardless of later passes
  const g = { rules: [
    { field: 'a', pass: ['x'], warn: [], fail: ['y'], blank: 'warn', msg: {} },
    { field: 'b', pass: ['z'], warn: [], fail: [], blank: 'warn', msg: {} }], notes: [] };
  assert.strictEqual(evaluateGrant(g, { a: 'y', b: 'z' }, {}).status, 'ineligible');
  // all-blank -> likely (to-confirm), not conditional
  assert.strictEqual(evaluateGrant(g, {}, {}).status, 'likely');
  // a downgrade note makes an otherwise-eligible grant conditional
  assert.strictEqual(evaluateGrant({ rules: [], notes: [{ t: 'warn', x: 'q', downgrade: true }] }, {}, {}).status, 'conditional');
});
