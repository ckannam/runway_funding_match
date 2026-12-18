'use strict';
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path');
const { findConnections } = require('../engine/connections.js');
const ROOT = path.join(__dirname, '..');
const SCHOOLS = ['cornell-runway', 'columbia-ctv', 'nyu-tov', 'querrey', 'ucsf-catalyst'];
const load = (sid, f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'schools', sid, 'data', f), 'utf8'));

test('every connection row resolves to a firm on its school site', () => {
  let rows = 0;
  for (const sid of SCHOOLS) {
    const conns = load(sid, 'connections.json'), VC = load(sid, 'investors.json');
    for (const c of conns) {
      const hit = VC.find(v => findConnections(v, [c]).length);
      assert.ok(hit, `${sid}: connection "${c.name || c.firm}" (firm "${c.firm}") resolves to no on-site firm`);
      rows++;
    }
  }
  assert.ok(rows >= 30, `expected 30+ connection rows, got ${rows}`);
});

test('matcher resolves parenthetical / fka firm-name variants, rejects unrelated', () => {
  const vc = n => ({ name: n });
  const row = f => [{ firm: f, name: 'X' }];
  assert.strictEqual(findConnections(vc('DCVC Bio'), row('DCVC (DCVC Bio)')).length, 1);
  assert.strictEqual(findConnections(vc('Earth Foundry'), row('Earth Foundry (fka Energy Foundry)')).length, 1);
  assert.strictEqual(findConnections(vc('Andreessen Horowitz'), row('Andreessen Horowitz (a16z Bio + Health)')).length, 1);
  assert.strictEqual(findConnections(vc('SOSV'), row('SOSV (SOSV NY / IndieBio NY / HAX)')).length, 1);
  assert.strictEqual(findConnections(vc('Lux Capital'), row('Pear VC')).length, 0);
});
