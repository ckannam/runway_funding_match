'use strict';
// Loops over schools/, writes dist/<school>/index.html plus its assets.
// Usage: node build.js            build every non-draft school
//        node build.js --all      include draft schools
//        node build.js jhtv       build named schools only
const fs = require('fs'), path = require('path'), yaml = require('js-yaml');

const ROOT = __dirname, DIST = path.join(ROOT, 'dist'), ENGINE = path.join(ROOT, 'engine');
const RESEARCH_API = 'https://runway-funding-match.onrender.com'; // live-research backend (server/)
const readJSON = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const get = (o, k) => k.split('.').reduce((a, p) => (a == null ? a : a[p]), o);

// {{a.b}} is HTML-escaped, {{{a}}} is raw. Unknown keys fail the build.
function render(tpl, vars) {
  return tpl.replace(/\{\{\{\s*([\w.]+)\s*\}\}\}|\{\{\s*([\w.]+)\s*\}\}/g, (_, raw, safe) => {
    const v = get(vars, raw || safe);
    if (v === undefined) throw new Error(`template key not found: ${raw || safe}`);
    return raw ? String(v) : esc(String(v).replace(/\s+/g, ' ').trim());
  });
}

function themeCss(t = {}) {
  const map = { primary: ['--blue', '--navy'], primaryHover: ['--blue-lt'], accent: ['--gold', '--gold-tx'], accentBg: ['--gold-bg'], accentBorder: ['--gold-bd'] };
  const decl = Object.entries(map).filter(([k]) => t[k]).flatMap(([k, vars]) => vars.map(v => `${v}:${t[k]}`));
  for (const k of Object.keys(t)) if (!map[k]) throw new Error(`unknown theme key: ${k}`);
  return decl.length ? `:root{${decl.join(';')}}` : '';
}

function validate(id, d, taxonomy) {
  const doms = new Set(Object.keys(taxonomy.domains)), errs = [];
  const ids = new Set();
  for (const s of d.startups) {
    if (ids.has(s.id)) errs.push(`duplicate startup id ${s.id}`); ids.add(s.id);
    for (const x of s.domains) if (!doms.has(x)) errs.push(`startup ${s.id}: unknown domain ${x}`);
    if (!s.domains.length) errs.push(`startup ${s.id}: no domains`);
  }
  const vids = new Set();
  for (const v of d.investors) {
    if (vids.has(v.id)) errs.push(`duplicate investor id ${v.id}`); vids.add(v.id);
    for (const x of [...v.primary, ...v.secondary, ...v.portfolio.flatMap(p => p.domains)]) if (!doms.has(x)) errs.push(`investor ${v.id}: unknown domain ${x}`);
    for (const p of v.portfolio) if (!/^https?:\/\//.test(p.source || '')) errs.push(`investor ${v.id}: portfolio "${p.company}" has no public source URL`);
  }
  for (const [sid, list] of Object.entries(d.overrides.pins || {})) {
    if (!ids.has(sid)) errs.push(`overrides.pins: unknown startup ${sid}`);
    for (const v of list) if (!vids.has(v)) errs.push(`overrides.pins: unknown investor ${v}`);
  }
  // Grant shape: a malformed grant breaks the screen at runtime, so fail the build instead.
  const gids = new Set();
  for (const g of (d.grants || [])) {
    if (!g.id || !g.title) errs.push(`grant missing id/title: ${JSON.stringify(g).slice(0, 60)}`);
    if (gids.has(g.id)) errs.push(`duplicate grant id ${g.id}`); gids.add(g.id);
    if (!Array.isArray(g.rules)) errs.push(`grant ${g.id}: rules must be an array`);
    else for (const r of g.rules) {
      if (!r.field) errs.push(`grant ${g.id}: rule with no field`);
      if (typeof r.msg !== 'object') errs.push(`grant ${g.id}: rule ${r.field} has no msg object`);
    }
  }
  if (errs.length) throw new Error(`${id}:\n  ` + errs.join('\n  '));
  // Soft: a startup with no grant profile still works (shows "use the checker"), but warn so new
  // API-added startups don't silently lose their grant screen as the data grows.
  const noProfile = d.startups.filter(s => !(d.grantProfiles || {})[s.name]).map(s => s.name);
  if (noProfile.length) console.warn(`  ${id}: ${noProfile.length} startup(s) without a grant profile: ${noProfile.join(', ')}`);
}

function copyDir(src, dst) {
  if (!fs.existsSync(src)) return 0;
  fs.mkdirSync(dst, { recursive: true }); let n = 0;
  for (const f of fs.readdirSync(src)) {
    const s = path.join(src, f), t = path.join(dst, f);
    if (fs.statSync(s).isDirectory()) n += copyDir(s, t); else { fs.copyFileSync(s, t); n++; }
  }
  return n;
}

function buildSchool(id, taxonomy, template) {
  const dir = path.join(ROOT, 'schools', id), cfg = yaml.load(fs.readFileSync(path.join(dir, 'config.yaml'), 'utf8'));
  if (cfg.id !== id) throw new Error(`${id}: config id "${cfg.id}" does not match folder`);
  const data = f => readJSON(path.join(dir, 'data', f));
  const d = {
    startups: data('startups.json'), investors: data('investors.json'), grants: data('grants.json'),
    overrides: data('overrides.json'), sources: fs.existsSync(path.join(dir, 'data', 'sources.json')) ? data('sources.json') : {},
    grantProfiles: fs.existsSync(path.join(dir, 'data', 'grant_profiles.json')) ? data('grant_profiles.json') : {},
    connections: fs.existsSync(path.join(dir, 'data', 'connections.json')) ? data('connections.json') : []
  };
  validate(id, d, taxonomy);
  const rubric = readJSON(path.join(ROOT, 'rubrics', `${cfg.rubric}.json`));
  const opDir = path.join(dir, 'one-pagers');
  for (const s of d.startups) if (s.onePager && !fs.existsSync(path.join(opDir, s.onePager))) throw new Error(`${id}: missing one-pager ${s.onePager}`);

  const out = path.join(DIST, id); fs.mkdirSync(out, { recursive: true });
  cfg.researchApi = cfg.researchApi || RESEARCH_API;
  const site = { config: cfg, rubric, taxonomy, ...d };
  fs.writeFileSync(path.join(out, 'data.js'), `window.SITE=${JSON.stringify(site)};\n`);
  for (const f of ['score.js', 'grants.js', 'connections.js', 'app.js', 'style.css']) fs.copyFileSync(path.join(ENGINE, f), path.join(out, f));
  const chips = (cfg.popular || []).map(p => `<button class="chip" data-go="${esc(p.go)}">${esc(p.label)}</button>`).join('\n        ');
  fs.writeFileSync(path.join(out, 'index.html'), render(template, {
    ...cfg, themeCss: themeCss(cfg.theme), popularChips: chips, uploadHidden: cfg.features && cfg.features.pitchbookUpload ? '' : ' hidden'
  }));
  const n = copyDir(opDir, path.join(out, 'one-pagers'));
  return { id, name: cfg.name, institution: cfg.institution, startups: d.startups.length, investors: d.investors.length, onePagers: n };
}

function main(argv) {
  const all = argv.includes('--all'), named = argv.filter(a => !a.startsWith('--'));
  const taxonomy = readJSON(path.join(ENGINE, 'taxonomy.json')), template = fs.readFileSync(path.join(ENGINE, 'template.html'), 'utf8');
  const schools = fs.readdirSync(path.join(ROOT, 'schools')).filter(s => fs.existsSync(path.join(ROOT, 'schools', s, 'config.yaml')));
  const pick = schools.filter(s => named.length ? named.includes(s) : all || !yaml.load(fs.readFileSync(path.join(ROOT, 'schools', s, 'config.yaml'), 'utf8')).draft);
  fs.rmSync(DIST, { recursive: true, force: true }); fs.mkdirSync(DIST);
  const built = pick.map(s => buildSchool(s, taxonomy, template));
  // Root page: redirect when there is one school, otherwise a list.
  const links = built.map(b => `<li><a href="${b.id}/">${esc(b.name)}</a> — ${esc(b.institution)}</li>`).join('');
  const redirect = built.length === 1 ? `<meta http-equiv="refresh" content="0; url=${built[0].id}/">` : '';
  fs.writeFileSync(path.join(DIST, 'index.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">${redirect}<title>Funder Match</title></head><body><ul>${links}</ul></body></html>\n`);
  fs.writeFileSync(path.join(DIST, '.nojekyll'), '');
  for (const b of built) console.log(`built dist/${b.id}/  ${b.startups} startups · ${b.investors} investors · ${b.onePagers} one-pagers`);
  return built;
}

if (require.main === module) {
  try { main(process.argv.slice(2)); } catch (e) { console.error('build failed: ' + e.message); process.exit(1); }
}
module.exports = { main, render, themeCss, validate };
