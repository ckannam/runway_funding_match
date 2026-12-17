'use strict';
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const { main, render, themeCss } = require('../build.js');

test('engine and rubric contain no school names', () => {
  for (const f of fs.readdirSync(path.join(ROOT, 'engine'))) {
    const t = fs.readFileSync(path.join(ROOT, 'engine', f), 'utf8');
    for (const w of ['Cornell', 'Runway', 'JHTV', 'Hopkins', 'Duke']) assert.ok(!t.includes(w), `${f} mentions ${w}`);
  }
});

test('template rendering escapes and fails on unknown keys', () => {
  assert.strictEqual(render('{{a}}|{{{a}}}', { a: '<b>' }), '&lt;b&gt;|<b>');
  assert.throws(() => render('{{missing}}', {}));
  assert.throws(() => themeCss({ bogus: '#fff' }));
});

test('every school builds and produces a page with no leftover placeholders', () => {
  const built = main(['--all']);
  assert.ok(built.length >= 1);
  for (const b of built) {
    const html = fs.readFileSync(path.join(ROOT, 'dist', b.id, 'index.html'), 'utf8');
    assert.ok(!/\{\{/.test(html), `${b.id} has unrendered placeholders`);
    for (const f of ['data.js', 'score.js', 'app.js', 'style.css']) assert.ok(fs.existsSync(path.join(ROOT, 'dist', b.id, f)));
  }
});

test('no private or PitchBook-export data is tracked or built', () => {
  const tracked = execSync('git ls-files', { cwd: ROOT }).toString().split('\n');
  assert.ok(!tracked.some(f => /private\/|\.csv$|\.xlsx$|PitchBook/i.test(f)), 'private file tracked');
  const pub = fs.readFileSync(path.join(ROOT, 'dist', 'cornell-runway', 'data.js'), 'utf8');
  const priv = path.join(ROOT, 'schools', 'cornell-runway', 'data', 'private', 'runway_backers_pitchbook.json');
  if (fs.existsSync(priv)) {
    // Deal amounts and round names only PitchBook gave us must not leak into the build.
    assert.ok(!pub.includes('PitchBook ID') && !pub.includes('pitchbook.com/data'), 'PitchBook-only fields in build');
  }
  assert.ok(!pub.includes('Created for:'), 'export header in build');
});

test('every public portfolio fact carries a source URL', () => {
  const inv = JSON.parse(fs.readFileSync(path.join(ROOT, 'schools/cornell-runway/data/investors.json'), 'utf8'));
  for (const v of inv) for (const p of v.portfolio) assert.match(p.source, /^https?:\/\//, `${v.id}/${p.company}`);
});
