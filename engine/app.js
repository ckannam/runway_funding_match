'use strict';
// Generic funder-match app. All school content comes from window.SITE (written by build.js).
document.addEventListener('DOMContentLoaded', () => {
  const SITE = window.SITE, CFG = SITE.config, COPY = CFG.copy, TAX = SITE.taxonomy;
  const scorer = Scorer.createScorer(SITE.rubric, TAX), RB = SITE.rubric;
  const CO = SITE.startups, GR = SITE.grants, SRC = SITE.sources, OV = SITE.overrides || {};
  const BASE = SITE.investors; let VC = BASE.slice();
  const GPROF = SITE.grantProfiles || {}, GCFG = CFG.grants || {}, GCTX = { university: GCFG.university || '' };
  const RESEARCH_API = (CFG.researchApi || '').replace(/\/$/, '');
  const CONN = SITE.connections || [], CONNLABEL = (CFG.connections && CFG.connections.label) || 'School connections';
  let CONN_BY_VC = {}, CONN_PEOPLE = [];
  function indexConnections() {
    CONN_BY_VC = {}; CONN_PEOPLE = [];
    if (!CONN.length || typeof Connections === 'undefined') return;
    for (const v of VC) {
      const m = Connections.findConnections(v, CONN);
      if (!m.length) continue;
      CONN_BY_VC[v.id] = m;
      for (const c of m) if (c.name) CONN_PEOPLE.push({ name: c.name, role: c.role, vcId: v.id, firm: v.name });
    }
  }
  const connCount = v => { const m = CONN_BY_VC[v.id]; return m ? (m.filter(c => c.name).length || m.length) : 0; };
  function connPillHTML(v) {
    const n = connCount(v); if (!n) return '';
    return `<span class="pill conn-pill" title="Alumni and affiliates at this firm, from public bios">${esc(CONNLABEL)} · ${n}</span>`;
  }
  function connListHTML(v) {
    const m = CONN_BY_VC[v.id]; if (!m || !m.length) return '';
    const rows = m.map(c => {
      const src = c.source ? ` <a href="${esc(c.source)}" target="_blank" rel="noopener" class="conn-src">source</a>` : '';
      return c.name
        ? `<li class="conn-row"><div class="conn-head"><span class="conn-name">${esc(c.name)}</span>${c.role ? `<span class="conn-role">${esc(c.role)}</span>` : ''}</div><div class="conn-detail">${esc(c.connection)}${src}</div></li>`
        : `<li class="conn-row conn-firm"><div class="conn-detail">${esc(c.connection)}${src}</div></li>`;
    }).join('');
    return `<div class="conn-section"><p class="section-label">${esc(CONNLABEL)} — ${connCount(v)}</p><ul class="conn-list">${rows}</ul></div>`;
  }
  const DOM = Object.fromEntries(Object.entries(TAX.domains).map(([k, d]) => [k, d.label]));
  const COLOR = Object.fromEntries(Object.entries(TAX.domains).map(([k, d]) => [k, d.color]));
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const OP_DIR = 'one-pagers/';
  const byId = (arr, id) => arr.find(x => x.id === id);
  const pct = x => Math.round(x * 100) + '%';

  const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">${d}</svg>`;
  const ICONS = {
    ai: ic('<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>'),
    fin: ic('<path d="M3 21h18M5 21V10M10 21V10M14 21V10M19 21V10M2 10l10-7 10 7z"/>'),
    dh: ic('<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>'),
    neuro: ic('<path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 006 0V4a3 3 0 00-3 0zM15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-6 0"/>'),
    bio: ic('<path d="M9 3v11a3 3 0 006 0V3"/><path d="M6 8h12"/><path d="M5 21h14"/>'),
    robot: ic('<rect x="5" y="8" width="14" height="11" rx="2"/><path d="M12 8V4M9 13h.01M15 13h.01M9 16h6"/>'),
    energy: ic('<path d="M12 2a7 7 0 017 7c0 4-3 7-7 9-4-2-7-5-7-9a7 7 0 017-7z"/><path d="M12 9v6M9 12h6"/>'),
    ag: ic('<path d="M12 22V12M12 12C12 7 7 4 3 6c4 0 7 3 9 6zM12 12c0-5 5-8 9-6-4 0-7 3-9 6z"/>'),
    cyber: ic('<path d="M12 2l8 4v6c0 4.4-3.4 8.5-8 10-4.6-1.5-8-5.6-8-10V6l8-4z"/><path d="M9 12l2 2 4-4"/>'),
    women: ic('<circle cx="12" cy="9" r="5"/><path d="M12 14v8M9 19h6"/>'),
    consumer: ic('<path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 016 0"/>')
  };
  const pill = d => `<span class="pill"><span class="pill-dot" style="background:${COLOR[d]}"></span>${esc(DOM[d])}</span>`;
  const plain = t => `<span class="pill">${esc(t)}</span>`;
  const stageLabel = s => s === 'A' || s === 'B' ? 'Series ' + s : s === 'B+' ? 'Series B+' : s.charAt(0).toUpperCase() + s.slice(1);
  const back = `<button class="view-all-link" data-go="#/">← Back to catalog</button>`;
  let R = {};

  function stats() {
    indexConnections();
    R = Object.fromEntries(CO.map(s => [s.id, scorer.rankInvestors(VC, s, OV)]));
    const backers = VC.filter(v => (v.portfolio || []).some(p => p.homeDeal)).length;
    const upl = VC.length > BASE.length ? ' (INCL. YOUR UPLOAD)' : '';
    $('statLine').textContent = `${CO.length} STARTUPS · ${VC.length} INVESTORS${upl} · ${backers} PAST BACKERS · ${GR.length} GRANT PROGRAMS`;
  }

  // ── catalog ──
  function domainCard(d) {
    const cos = CO.filter(c => c.domains[0] === d);
    if (!cos.length) return '';
    const names = cos.slice(0, 4).map(c => `<span class="domain-tech-link" data-go="#/startup/${c.id}">${esc(c.name)}</span>`).join('');
    const more = cos.length > 4 ? `<span class="domain-tech-more">+${cos.length - 4} more</span>` : '';
    return `<div class="domain-card" data-go="#/domain/${d}">
      <div class="domain-card-top"><div class="domain-icon" style="color:${COLOR[d]}">${ICONS[d] || ''}</div>
      <div><div class="domain-name"><span class="domain-dot" style="background:${COLOR[d]}"></span>${esc(DOM[d])}</div>
      <div class="domain-count">${cos.length} startup${cos.length === 1 ? '' : 's'}</div></div></div>
      <div class="domain-techs">${names}${more}</div></div>`;
  }
  function catalog() {
    document.body.classList.remove('compact-hero');
    return `<div class="catalog-section">
      <div class="catalog-header"><h2>${esc(COPY.catalogTitle)}</h2><button class="view-all-link" data-go="#/all">View all ${CO.length} →</button></div>
      <div class="domain-grid">${TAX.order.map(domainCard).join('')}</div></div>`;
  }

  function startupCard(c, reason, score) {
    const op = c.onePager;
    const btns = `<button class="btn btn-secondary btn-sm" data-go="#/startup/${c.id}">Funding Profile</button>` +
      (op ? `<button class="btn btn-secondary btn-sm" data-prev="${esc(op)}">Preview</button><button class="btn btn-primary btn-sm" data-dl="${esc(op)}">Download</button>` : '');
    const meta = [c.cohort, c.track].filter(Boolean).join(' · ');
    return `<div class="tech-card">
      <h3 class="tech-card-title" data-go="#/startup/${c.id}">${esc(c.name)}${typeof score === 'number' ? ` <span class="tech-score">${score.toFixed(2)}</span>` : ''}</h3>
      ${c.founders.length ? `<p class="pi">${esc(c.founders.join(', '))}</p>` : ''}
      ${reason ? `<p class="match-reason">${esc(reason)}</p>` : ''}
      <p class="desc">${esc(c.description)}</p>
      <div class="tags">${c.domains.map(pill).join('')}${c.group && CFG.badges.tags && CFG.badges.tags[c.group] ? `<span class="pill backer-pill">${esc(CFG.badges.tags[c.group])}</span>` : ''}${meta ? plain(meta) : ''}</div>
      <div class="actions">${btns}</div></div>`;
  }
  function listView(title, cos) {
    document.body.classList.add('compact-hero');
    return `<div class="catalog-section"><div class="catalog-header"><h2>${esc(title)}</h2>${back}</div>
      <div class="tech-grid">${cos.map(c => startupCard(c)).join('')}</div></div>`;
  }

  // ── funding profile ──
  function reasonParts(x, s) {
    const parts = [];
    if (x.P && x.P.hits.length) parts.push(`has ${x.P.hits.length} portfolio compan${x.P.hits.length === 1 ? 'y' : 'ies'} like this (${x.P.hits.map(p => p.company).join('; ')})`);
    if (x.sec.shared.length) parts.push(`invests in ${x.sec.shared.map(d => DOM[d]).join(' & ')}`);
    if (x.inv.anySector) parts.push(COPY.anySectorReason);
    if (x.stage === 1) parts.push(`writes ${s.stage} checks`);
    return parts;
  }
  const homeBadge = v => {
    const deals = (v.portfolio || []).filter(p => p.homeDeal);
    if (!deals.length) return '';
    const t = deals.map(p => `${p.company.split(' (')[0]}: ${p.homeDeal.round}${p.homeDeal.year ? ' ' + p.homeDeal.year : ''} (${p.homeDeal.program})`).join('; ');
    return `<span class="pill backer-pill" title="${esc(t)}">${esc(CFG.badges.homeDeal)}${deals.length > 1 ? ' ×' + new Set(deals.map(p => p.company)).size : ''}</span>`;
  };
  const tagBadges = v => (v.tags || []).map(t => CFG.badges.tags && CFG.badges.tags[t] ? `<span class="pill backer-pill">${esc(CFG.badges.tags[t])}</span>` : '').join('');
  function fitRow(x, s) {
    const t = scorer.tier(x.score), v = x.inv;
    const badges = [`<span class="pill fit-tier-${t.cls}">${x.tied ? '=' : '#'}${x.rank} · ${t.label} · ${x.score.toFixed(2)}</span>`];
    if (x.pinned) badges.push('<span class="pill rel-badge">Pinned</span>');
    if (!x.P) badges.push(`<span class="pill fit-prelim" title="Scored from the firm's stated profile, no portfolio evidence yet">preliminary</span>`);
    badges.push(homeBadge(v), tagBadges(v));
    if (v.profileVerified === false) badges.push('<span class="pill fit-prelim" title="Stage, check size and sector focus not yet confirmed from the firm\'s own site">profile unverified</span>');
    if (v.fromUpload) badges.push('<span class="pill rel-badge">From your export</span>');
    const parts = reasonParts(x, s);
    const detail = (parts.length ? `${esc(v.name.split(' ')[0])} ${esc(parts.join(' and '))}.` : '') +
      `<div class="score-parts">PORTFOLIO ${(x.P ? x.P.score : 0).toFixed(2)} · STAGE/CHECK ${x.sc.toFixed(2)} · SECTOR ${x.sec.s.toFixed(2)}</div>`;
    return `<div class="vc-fit-row"><div class="vc-fit-main">
      <a href="#/vc/${esc(v.id)}" class="vc-fit-name">${esc(v.name)}</a>${badges.join('')}
      <span class="jhu-count-pill none">${esc(v.location)}</span></div>
      <div class="vc-fit-detail">${detail}</div></div>`;
  }
  // ── grant screening (engine: grants.js) ──
  const GSTATUS = { eligible: { l: 'Eligible', c: 'eligible' }, likely: { l: 'Likely', c: 'likely' }, conditional: { l: 'Conditional', c: 'conditional' }, ineligible: { l: 'Not eligible', c: 'ineligible' } };
  const RICON = { pass: '✓', warn: '⚠', todo: '?', fail: '✕', info: '·' };
  const STATUSPILL = { cycle: 'Rolling', upcoming: 'Upcoming', verify: 'Verify deadline' };
  const GORDER = ['eligible', 'likely', 'conditional', 'ineligible'];
  const grantLink = ans => '#/grants?' + new URLSearchParams(ans).toString();
  function grantAnswers() {
    const h = location.hash, q = h.indexOf('?'), o = {};
    if (q >= 0) new URLSearchParams(h.slice(q + 1)).forEach((v, k) => { if (v) o[k] = v; });
    return o;
  }
  const subTok = s => String(s).replace(/\{UNIVERSITY\}/g, GCFG.university || 'the university')
    .replace(/\{STATE\}/g, GCFG.stateName || 'your state').replace(/\{CITY\}/g, GCFG.city || 'your city')
    .replace(/\{TTO\}/g, GCFG.ttoName || 'the tech-transfer office');
  function grantCard(ev) {
    const g = ev.grant, st = GSTATUS[ev.status];
    const pills = [];
    if (st) pills.push(`<span class="pill grant-pill-${st.c}">${st.l}</span>`);
    if (g.status === 'closed-watch') pills.push('<span class="pill gr-closed">Closed · watch for next round</span>');
    else if (STATUSPILL[g.status]) pills.push(`<span class="pill">${STATUSPILL[g.status]}</span>`);
    if (g.internal) pills.push(`<span class="pill gr-internal">Internal to ${esc(GCFG.university || 'university')}</span>`);
    const reasons = ev.notes.map(n => `<li class="gr-reason gr-${n.t}"><span class="gr-ic">${RICON[n.t] || '·'}</span>${esc(n.x)}</li>`).join('');
    const apply = g.applyUrl ? `<a href="${esc(g.applyUrl)}" target="_blank" rel="noopener" class="gr-apply">Apply →</a>${g.linkChecked === false ? '<span class="gr-unchecked" title="Link built from the program site, not yet click-checked">link not yet checked</span>' : ''}` : '';
    const ver = g.lastVerified ? `<span class="gr-verified">Verified ${esc(g.lastVerified)}</span>` : '';
    return `<div class="grant-card${st ? ' gr-' + st.c : ''}">
      <div class="grant-card-head"><div><span class="grant-card-title">${esc(g.title)}</span><div class="grant-card-org">${esc(g.org || '')}${g.cat ? ' · ' + esc(g.cat) : ''}</div></div><div class="grant-card-pills">${pills.join('')}</div></div>
      <div class="grant-card-meta">${esc([g.amount, g.deadline].filter(Boolean).join(' · '))}</div>
      ${reasons ? `<ul class="gr-reasons">${reasons}</ul>` : ''}
      <div class="grant-card-foot">${apply}${ver}</div></div>`;
  }
  function grantScreen(evals, preco) {
    const main = preco ? evals.filter(e => !e.grant.hideInPreCo) : evals;
    const adv = preco ? evals.filter(e => e.grant.hideInPreCo) : [];
    const groups = GORDER.map(k => {
      const items = main.filter(e => e.status === k); if (!items.length) return '';
      const cards = `<div class="grant-cards">${items.map(grantCard).join('')}</div>`;
      return k === 'ineligible'
        ? `<details class="grant-group"><summary>Not eligible (${items.length})</summary>${cards}</details>`
        : `<div class="grant-group"><p class="section-label">${GSTATUS[k].l} — ${items.length}</p>${cards}</div>`;
    }).join('');
    const advBlock = adv.length ? `<details class="grant-group"><summary>Advanced / later-stage programs (${adv.length})</summary><div class="grant-cards">${adv.map(grantCard).join('')}</div></details>` : '';
    return groups + advBlock || '<p class="grant-disclaimer">No programs to show.</p>';
  }
  function startupGrants(c) {
    const answers = GPROF[c.name];
    const head = `<div class="catalog-header" style="margin-bottom:8px"><p class="section-label" style="margin:0">Non-dilutive funding — ${GR.length}-program screen</p>${answers ? `<button class="view-all-link" data-go="${grantLink(answers)}">Open in grant checker →</button>` : ''}</div>`;
    if (!answers) return `<div class="profile-section">${head}<p class="grant-disclaimer">Use the <button class="inline-link" data-go="#/grants">grant checker</button> to screen against all ${GR.length} programs.</p></div>`;
    const preco = ['ideation', 'forming'].includes(answers.ventureStage);
    return `<div class="profile-section">${head}${grantScreen(Grants.evaluateAll(GR, answers, GCTX), preco)}
      <p class="grant-disclaimer">Pre-screen from public info. Blank founder details (U.S. ownership, entity type) show as “to confirm” and count toward Likely, not against you. Confirm before applying.</p></div>`;
  }
  const F = (id, label, opts) => ({ id, label, opts: opts.map(o => ({ v: o[0], l: o[1] })) });
  const FIELD_DEFS = [
    F('ventureStage', 'Venture stage', [['ideation', 'Ideation'], ['forming', 'Forming'], ['pre_seed', 'Pre-seed'], ['seed', 'Seed'], ['series_a', 'Series A'], ['growth', 'Growth']]),
    F('entityType', 'Entity type', [['c_corp', 'C-corp'], ['llc', 'LLC'], ['partnership', 'Partnership'], ['sole_prop', 'Sole proprietor'], ['none', 'Not yet incorporated']]),
    F('technologyType', 'Technology type', [['therapeutic', 'Therapeutic'], ['device', 'Medical device'], ['diagnostic', 'Diagnostic'], ['digital_health', 'Digital health'], ['life_tools', 'Life-science tools'], ['synbio', 'Synthetic biology'], ['energy_climate', 'Energy / climate'], ['materials_chem', 'Materials / chemistry'], ['quantum_semis', 'Quantum / semiconductors'], ['ai_software', 'AI / software'], ['cyber', 'Cybersecurity'], ['robotics_hardware', 'Robotics / hardware'], ['consumer', 'Consumer'], ['other', 'Other']]),
    F('diseaseArea', 'Disease area', [['none', 'Not medical'], ['cardio', 'Cardiovascular'], ['neuro_degen', 'Neurodegenerative'], ['neuro_other', 'Neuro — other (epilepsy/stroke/TBI/psych)'], ['ms', 'Multiple sclerosis'], ['cancer', 'Cancer'], ['blood_cancer', 'Blood cancer'], ['infectious', 'Infectious disease'], ['amr', 'Antimicrobial resistance'], ['kidney', 'Kidney'], ['eye', 'Eye / vision'], ['pain_addiction', 'Pain / addiction'], ['autoimmune', 'Autoimmune'], ['womens', "Women's health"], ['peds', 'Pediatric'], ['rare', 'Rare disease'], ['cf', 'Cystic fibrosis'], ['veterans', 'Veterans'], ['other', 'Other']]),
    F('regenMed', 'Regenerative medicine', [['stem_cell', 'Stem cell'], ['gene_therapy', 'Gene therapy'], ['neither', 'Neither']]),
    F('affiliated', 'Lead inventor is at {UNIVERSITY}?', [['yes', 'Yes'], ['no', 'No']]),
    F('nyuCampus', 'NYU campus', [['wsq', 'Washington Square'], ['grossman', 'Grossman (Langone)'], ['abudhabi', 'Abu Dhabi'], ['shanghai', 'Shanghai']]),
    F('leadRole', 'Lead’s role', [['faculty', 'Faculty'], ['postdoc', 'Postdoc'], ['phd_student', 'PhD student'], ['student', 'Student'], ['staff', 'Staff'], ['external', 'External']]),
    F('disclosed', 'Invention disclosed to {TTO}?', [['yes', 'Yes'], ['no', 'No']]),
    F('licensing', 'IP licensing', [['unlicensed', 'Not yet licensed'], ['lt12', 'Licensed < 12 mo ago'], ['gt12', 'Licensed > 12 mo ago'], ['noip', 'No university IP']]),
    F('stateBased', '{STATE}-based?', [['yes', 'Yes'], ['planning', 'Planning to be'], ['no', 'No']]),
    F('cityBased', 'Based in {CITY}?', [['yes', 'Yes'], ['no', 'No']]),
    F('teamSize', 'Team size', [['founders_only', 'Founders only'], ['1_5', '1–5'], ['6_15', '6–15'], ['16_50', '16–50'], ['over_50', '50+']]),
    F('dilutive', 'Dilutive raised', [['0', 'None'], ['lt500k', '< $500K'], ['lt1m', '< $1M'], ['lt2m', '< $2M'], ['lt5m', '< $5M'], ['gt5m', '> $5M']]),
    F('vcMajority', 'VC-majority owned?', [['yes', 'Yes'], ['no', 'No']]),
    F('usOwned', 'Majority U.S.-owned?', [['yes', 'Yes'], ['no', 'No']]),
    F('founderUSPerson', 'Founder a U.S. citizen or PR?', [['yes', 'Yes'], ['no', 'No']]),
    F('sedi', 'SEDI / rural status', [['sedi', 'SEDI-owned'], ['rural', 'Rural'], ['both', 'Both'], ['none', 'Neither']]),
    F('hasSbirPhaseI', 'Won an SBIR/STTR Phase I?', [['yes', 'Yes'], ['no', 'No']]),
    F('hasPrototype', 'Working prototype?', [['yes', 'Yes'], ['no', 'No']]),
  ];
  function fieldsForSchool() {
    const used = new Set(); GR.forEach(g => (g.rules || []).forEach(r => used.add(r.field)));
    return FIELD_DEFS.filter(f => used.has(f.id));
  }
  function startupView(id) {
    const c = byId(CO, id); if (!c) return notFound();
    document.body.classList.add('compact-hero');
    const r = R[id], op = c.onePager, shown = r.slice(0, 4), more = r.slice(4);
    const fileBtns = op ? `<button class="btn btn-secondary" data-prev="${esc(op)}">Preview One-Pager</button><button class="btn btn-primary" data-dl="${esc(op)}">Download</button>`
      : `<span class="pill">One-pager in progress</span>`;
    return `<div class="catalog-section">
      <div class="catalog-header"><h2>Funding profile</h2>${back}</div>
      <div class="vc-header"><div><h2>${esc(c.name)}</h2>
        ${c.founders.length ? `<p class="pi" style="margin:4px 0 8px">${esc(c.founders.join(', '))}</p>` : ''}
        <div class="vc-meta">${c.domains.map(pill).join('')}${plain(stageLabel(c.stage))}${[c.cohort, c.track].filter(Boolean).length ? plain([c.cohort, c.track].filter(Boolean).join(' ')) : ''}</div></div>
        <div class="vc-actions">${fileBtns}</div></div>
      <p class="tech-profile-desc">${esc(c.description)}</p>
      <p class="section-label">Investor fit — ${r.length} firm${r.length === 1 ? '' : 's'}</p>
      <div class="vc-fit-list">${shown.map(x => fitRow(x, c)).join('') || '<p class="jhu-no-connections">No investor in the database fits this startup yet.</p>'}
        ${more.length ? `<div id="moreVcFits" style="display:none">${more.map(x => fitRow(x, c)).join('')}</div>
        <button class="btn btn-secondary btn-sm" id="moreVcFitsBtn" data-more="${more.length}">Show ${more.length} more match${more.length === 1 ? '' : 'es'}</button>` : ''}
      </div>
      ${startupGrants(c)}
    </div>`;
  }

  // ── investor view ──
  function vcView(id) {
    const v = byId(VC, id); if (!v) return notFound();
    document.body.classList.add('compact-hero');
    const pills = [...(v.primary || []), ...(v.secondary || [])].map(pill).join('') + (v.stages || []).map(s => plain(stageLabel(s))).join('') +
      (v.check && v.check.min != null ? plain(`$${v.check.min}M${v.check.max ? '–$' + v.check.max + 'M' : '+'} checks`) : '');
    const P = v.portfolio || [];
    const port = P.length ? `<details class="recent-activity" open><summary>Portfolio evidence (${P.length} public)</summary>
      <table><thead><tr><th>Company</th><th>Sectors</th><th>Stage when backed</th><th>Source</th></tr></thead><tbody>
      ${P.map(p => `<tr><td>${esc(p.company)}${p.homeDeal ? ` <span class="pill backer-pill">${esc(p.homeDeal.program)}</span>` : ''}</td><td>${p.domains.map(x => esc(DOM[x])).join(', ')}</td><td>${esc(p.homeDeal ? p.homeDeal.round : p.stage ? stageLabel(p.stage) : 'not public')}</td><td>${p.source ? `<a href="${esc(p.source)}" target="_blank" rel="noopener">link</a>` : ''}</td></tr>`).join('')}
      </tbody></table><p class="ra-caveat">A public sample, not the full portfolio.</p></details>`
      : `<p class="jhu-no-connections">No portfolio evidence yet. This firm is scored on its stated profile and capped at ${RB.statedMax.toFixed(2)}.</p>`;
    const matches = scorer.rankStartups(CO, v);
    return `<div class="catalog-section">
      <div class="vc-header"><div><h2>${esc(v.name)}</h2><div class="vc-meta">${pills}</div>
        <div class="rel-line">${homeBadge(v)}${tagBadges(v)}${connPillHTML(v)}${v.profileVerified === false ? '<span class="pill fit-prelim">profile unverified</span>' : ''}</div>
        <p class="tech-profile-desc" style="margin:10px 0 0">${esc(v.note)} ${esc(v.location)}.</p></div></div>
      ${port}
      ${connListHTML(v)}
      <p class="section-label">${matches.length} matched startup${matches.length === 1 ? '' : 's'} <span class="score-note">— fit scores are 0–1 estimates, not probabilities</span></p>
      <div class="tech-grid">${matches.map(o => startupCard(o.s, reasonParts(o.x, o.s).join('; '), o.x.score)).join('')}</div></div>`;
  }
  function investorsView() {
    document.body.classList.add('compact-hero');
    const list = VC.slice().sort((a, b) => ((b.portfolio || []).some(p => p.homeDeal) - (a.portfolio || []).some(p => p.homeDeal)) || a.name.localeCompare(b.name));
    return `<div class="catalog-section"><div class="catalog-header"><h2>Investors</h2>${back}</div>
      <div class="vc-brief-grid">${list.map(v => `<div class="vc-brief-card"><div class="vc-brief-name">${esc(v.name)}</div>
      <div class="vc-brief-focus">${esc(v.location)} · ${v.anySector ? 'Any sector' : [...(v.primary || []), ...(v.secondary || [])].map(d => DOM[d]).join(', ') || 'Any sector'}</div>
      <div class="rel-line">${homeBadge(v)}${connPillHTML(v)}</div>
      <div class="vc-brief-actions"><button class="btn btn-secondary btn-sm" data-go="#/vc/${esc(v.id)}">Matched startups</button></div></div>`).join('')}</div></div>`;
  }
  function grantsView() {
    document.body.classList.add('compact-hero');
    const ans = grantAnswers(), fields = fieldsForSchool(), has = Object.keys(ans).length > 0;
    const form = fields.map(f => `<label class="gf"><span>${esc(subTok(f.label))}</span>
      <select data-gf="${f.id}"><option value="">—</option>${f.opts.map(o => `<option value="${o.v}"${ans[f.id] === o.v ? ' selected' : ''}>${esc(o.l)}</option>`).join('')}</select></label>`).join('');
    const body = has
      ? grantScreen(Grants.evaluateAll(GR, ans, GCTX), ['ideation', 'forming'].includes(ans.ventureStage))
      : `<p class="section-label">All ${GR.length} programs</p><div class="grant-cards">${GR.map(g => grantCard({ grant: g, status: null, notes: [] })).join('')}</div>`;
    return `<div class="catalog-section"><div class="catalog-header"><h2>Grant &amp; prize checker</h2>${back}</div>
      <p class="tech-profile-desc">Answer what you can — blanks become “to confirm.” ${has ? `Screening against all ${GR.length} programs. Nothing is filtered: ineligible programs are collapsed below.` : `An empty form browses all ${GR.length} programs.`}</p>
      <div class="grant-form">${form}</div>
      <div class="grant-form-actions"><button class="btn btn-secondary btn-sm" id="gClear">Clear answers</button></div>
      ${body}</div>`;
  }
  // ── live firm research (backend: server/) ──
  function researchView(firm) {
    document.body.classList.add('compact-hero');
    setTimeout(() => runResearch(firm), 20);
    return `<div class="catalog-section"><div class="catalog-header"><h2>Researching ${esc(firm)}…</h2>${back}</div>
      <div id="researchBody"><p class="tech-profile-desc">Searching public sources and scoring against the ${CO.length} startups here. This runs live and can take a minute or two.</p>
      <div class="research-loading"><span class="research-dot"></span><span class="research-dot"></span><span class="research-dot"></span></div></div></div>`;
  }
  async function runResearch(firm) {
    if (!RESEARCH_API) return;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const fail = msg => { const b = $('researchBody'); if (b) b.innerHTML = `<p class="grant-disclaimer">Couldn’t research “${esc(firm)}”. ${esc(msg)} The research service also spins down when idle — if this is the first request in a while, give it a minute and try again.</p>`; };
    try {
      const start = await fetch(RESEARCH_API + '/api/research-firm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ firm, school: CFG.id }) }).then(r => r.json());
      if (!start.jobId) throw new Error(start.error || 'could not start research');
      let res = null;
      for (let i = 0; i < 60; i++) {
        if (!$('researchBody')) return; // navigated away
        await sleep(4000);
        const j = await fetch(RESEARCH_API + '/api/job/' + start.jobId).then(r => r.json());
        if (j.status === 'done') { res = j.result; break; }
        if (j.status === 'error') throw new Error(j.error || 'research failed');
      }
      if (!res) throw new Error('Timed out.');
      const b = $('researchBody'); if (b) b.innerHTML = renderResearchBody(res);
    } catch (e) { fail((e && e.message) || 'error'); }
  }
  function renderResearchBody(res) {
    const f = res.firm || {}, m = res.matches || [];
    const sectors = (f.anySector ? [] : [...(f.primary || []), ...(f.secondary || [])]).map(pill).join('')
      + (f.stages || []).map(s => plain(stageLabel(s))).join('') + (f.anySector ? plain('Any sector') : '');
    const port = (f.portfolio || []).length ? `<details class="recent-activity" open><summary>Public portfolio (${f.portfolio.length})</summary>
      <ul class="src-list">${f.portfolio.map(p => `<li>${esc(p.company)}${p.source ? ` — <a href="${esc(p.source)}" target="_blank" rel="noopener">source</a>` : ''}</li>`).join('')}</ul></details>` : '';
    const rows = m.length ? m.map(x => { const t = scorer.tier(x.score); return `<a class="research-match" href="#/startup/${esc(x.id)}"><span class="rm-name">${esc(x.name)}</span><span class="pill fit-tier-${t.cls}">${t.label} · ${x.score.toFixed(2)}</span><span class="rm-doms">${(x.domains || []).map(d => esc(DOM[d])).join(', ')}</span></a>`; }).join('') : '<p class="jhu-no-connections">No fit found among the startups here.</p>';
    return `<div class="vc-meta">${sectors}</div>
      <div class="rel-line"><span class="pill research-pill">Researched live · unverified</span></div>
      ${f.note ? `<p class="tech-profile-desc" style="margin:8px 0 0">${esc(f.note)}${f.location ? ' ' + esc(f.location) + '.' : ''}</p>` : ''}
      ${port}
      <p class="section-label">How ${esc(f.name)} fits these startups — ${m.length}</p>
      <div class="research-matches">${rows}</div>
      <p class="grant-disclaimer">Researched live from public sources; sectors, stages and fit are model estimates, not verified. Confirm before acting.</p>`;
  }
  function methodView() {
    document.body.classList.add('compact-hero');
    const W = RB.weights, cr = RB.portfolio.creditByStageDistance, T = RB.tiers;
    return `<div class="catalog-section method"><div class="catalog-header"><h2>How the score works</h2>${back}</div>
      <p class="section-label">Rubric ${esc(RB.version)}${RB.description ? " — " + esc(RB.description.replace(/^Rubric \w+ /, "")) : ""}</p>
      <div class="weight-bar"><div style="width:${pct(W.portfolio)}">PORTFOLIO ${pct(W.portfolio)}</div><div style="width:${pct(W.stageCheck)}">STAGE/CHECK ${pct(W.stageCheck)}</div><div style="width:${pct(W.sector)}">SECTOR ${pct(W.sector)}</div></div>
      <p><b>Portfolio (${pct(W.portfolio)}).</b> Each portfolio company sharing the startup's main sector earns ${cr[0]} at the same stage, ${cr[1]} one stage away and ${cr[2]} otherwise; sharing only a secondary sector earns ${RB.portfolio.secondaryDomainMultiplier === .5 ? 'half' : RB.portfolio.secondaryDomainMultiplier + '×'}. The total runs through 1 − e<sup>−credit/${RB.portfolio.K}</sup>, so each extra match adds less and the score never hits 1.0.</p>
      <p><b>Stage and check (${pct(W.stageCheck)}).</b> Half is whether the firm invests at the startup's stage (${esc(COPY.stageNote)}); half is whether its smallest check fits that round.</p>
      <p><b>Sector (${pct(W.sector)}).</b> Full credit when the startup's main sector is a core focus, partial for a secondary focus or a sector-agnostic firm. Firms with no portfolio evidence are scored on stage and sector alone and capped at ${RB.statedMax.toFixed(2)}, below ${T[0].label.split(' ')[0]}.${RB.statedWhenNoPortfolioHits ? ' The same applies when none of a firm\'s public portfolio companies share the startup\'s sectors.' : ''}</p>
      <p><b>Tiers and ties.</b> ${T.map((t, i) => `${t.label} ${i === 0 ? `at ${t.min.toFixed(2)} or above` : i === T.length - 1 ? `below ${T[i - 1].min.toFixed(2)}` : `${t.min.toFixed(2)}–${(T[i - 1].min - .01).toFixed(2)}`}`).join(', ')}. Firms with the same score to ${RB.tieDecimals} decimals share a rank (shown as =); within a tie, past backers of this program come first.</p>
      <p><b>${esc(CFG.badges.homeDeal)}.</b> The firm appears in a publicly announced round for a company from this program. Hover the badge for the company and round. These deals also count as portfolio evidence.</p>
      <p class="section-label">Limits</p>
      <ul><li>Portfolios here are a few companies per firm verified in public sources, so portfolio scores run conservative.</li>
      <li>Firms marked "profile unverified" have stage and sector focus inferred from their deals, not confirmed on their own site.</li>
      ${CFG.features.pitchbookUpload ? '<li>The upload button reads a PitchBook "Search Result Columns" investor export in your browser and updates stage, check size and sectors. The file is never saved or sent.</li>' : ''}
      <li>Grant programs are screened against your answers in the grant checker; unanswered questions count as “to confirm” (Likely) rather than against you, and nothing is filtered — ineligible programs are just collapsed.</li></ul>
      <p class="section-label">Sources</p>
      <ol class="src-list">${Object.entries(SRC).map(([u, t]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ol></div>`;
  }
  function notFound() { return `<div class="catalog-section"><div class="not-found"><h2>Not found</h2><p>That page doesn't exist. ${back}</p></div></div>`; }

  // ── router ──
  function route() {
    const h = decodeURIComponent(location.hash || '#/');
    let m, html;
    if ((m = h.match(/^#\/startup\/([\w-]+)/))) html = startupView(m[1]);
    else if ((m = h.match(/^#\/vc\/([\w-]+)/))) html = vcView(m[1]);
    else if ((m = h.match(/^#\/domain\/(\w+)/))) html = DOM[m[1]] ? listView(DOM[m[1]], CO.filter(c => c.domains.includes(m[1]))) : notFound();
    else if (h === '#/all') html = listView(COPY.allTitle, CO);
    else if (h === '#/investors') html = investorsView();
    else if (h.startsWith('#/grants')) html = grantsView();
    else if ((m = h.match(/^#\/research\/(.+)/))) html = researchView(m[1]);
    else if (h === '#/method') html = methodView();
    else html = catalog();
    $('view').innerHTML = html;
    if (h !== '#/' && h !== '' && !h.startsWith('#/grants')) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  // grant-checker: a changed answer rewrites the hash (which re-renders, keeping state in the URL)
  document.addEventListener('change', e => {
    if (!e.target.matches('[data-gf]')) return;
    const o = {};
    document.querySelectorAll('[data-gf]').forEach(s => { if (s.value) o[s.dataset.gf] = s.value; });
    location.hash = Object.keys(o).length ? '#/grants?' + new URLSearchParams(o).toString() : '#/grants';
  });

  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]'); if (g) { e.stopPropagation(); location.hash = g.dataset.go; $('suggest').style.display = 'none'; return; }
    const rr = e.target.closest('[data-research]'); if (rr) { e.stopPropagation(); $('suggest').style.display = 'none'; location.hash = '#/research/' + encodeURIComponent(rr.dataset.research); return; }
    const p = e.target.closest('[data-prev]'); if (p) return preview(p.dataset.prev);
    const d = e.target.closest('[data-dl]'); if (d) return download(d.dataset.dl);
    if (e.target.id === 'gClear') { location.hash = '#/grants'; return; }
    if (e.target.id === 'moreVcFitsBtn') {
      const more = $('moreVcFits'), hidden = more.style.display === 'none';
      more.style.display = hidden ? '' : 'none';
      e.target.textContent = hidden ? 'Show fewer matches' : `Show ${e.target.dataset.more} more matches`;
    }
  });

  // ── search ──
  function hits(q) {
    q = q.trim().toLowerCase(); if (!q) return [];
    const out = [];
    CO.forEach(c => { if (c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)) out.push({ type: 'technology', label: c.name, sub: DOM[c.domains[0]], go: '#/startup/' + c.id }); });
    VC.forEach(v => { if (v.name.toLowerCase().includes(q)) out.push({ type: 'firm', label: v.name, sub: v.location, go: '#/vc/' + v.id }); });
    Object.entries(DOM).forEach(([k, n]) => { if (n.toLowerCase().includes(q)) out.push({ type: 'domain', label: n, sub: 'Sector', go: '#/domain/' + k }); });
    CONN_PEOPLE.forEach(p => { if (p.name.toLowerCase().includes(q)) out.push({ type: 'person', label: p.name, sub: p.role ? `${p.role} · ${p.firm}` : p.firm, go: '#/vc/' + p.vcId }); });
    return out.slice(0, 8);
  }
  $('q').addEventListener('input', () => {
    const q = $('q').value, h = hits(q), box = $('suggest');
    const research = (RESEARCH_API && q.trim() && !h.some(x => x.type === 'firm'))
      ? `<div class="suggest-row suggest-research" data-research="${esc(q.trim())}"><span class="suggest-type suggest-type-firm">research</span><span class="suggest-label">Research “${esc(q.trim())}” live</span><span class="suggest-sub">not in the list — search the web</span></div>` : '';
    box.innerHTML = h.map(x => `<div class="suggest-row" data-go="${x.go}"><span class="suggest-type suggest-type-${x.type}">${x.type === 'technology' ? 'startup' : x.type === 'domain' ? 'sector' : x.type === 'person' ? 'connection' : 'firm'}</span><span class="suggest-label">${esc(x.label)}</span><span class="suggest-sub">${esc(x.sub)}</span></div>`).join('') + research;
    box.style.display = (h.length || research) ? '' : 'none';
  });
  const go = () => { const q = $('q').value.trim(), h = hits(q); if (h[0]) { location.hash = h[0].go; $('suggest').style.display = 'none'; } else if (RESEARCH_API && q) { $('suggest').style.display = 'none'; location.hash = '#/research/' + encodeURIComponent(q); } };
  $('qBtn').addEventListener('click', go);
  $('q').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });

  // ── one-pager preview/download ──
  let cur = null;
  function preview(f) {
    cur = f; $('previewTitle').textContent = f.replace(/\.[^.]+$/, '').replace(/_/g, ' ');
    const frame = $('previewFrame'), fb = $('previewFallback'); frame.src = ''; fb.style.display = 'none';
    if (location.hostname.includes('github.io')) frame.src = 'https://view.officeapps.live.com/op/embed.aspx?src=' + encodeURIComponent(CFG.siteUrl + encodeURI(OP_DIR + f));
    else fb.style.display = 'flex';
    $('previewModal').classList.add('open'); document.body.style.overflow = 'hidden';
  }
  function closePreview() { $('previewModal').classList.remove('open'); $('previewFrame').src = ''; document.body.style.overflow = ''; }
  function download(f) { const a = document.createElement('a'); a.href = OP_DIR + f; a.download = f; a.click(); }
  $('previewClose').addEventListener('click', closePreview);
  $('previewModal').addEventListener('click', e => { if (e.target.id === 'previewModal') closePreview(); });
  $('previewDl').addEventListener('click', () => cur && download(cur));
  $('previewDl2').addEventListener('click', () => cur && download(cur));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePreview(); });

  // ── PitchBook upload (parsed in the browser) ──
  if (CFG.features.pitchbookUpload) {
    $('file').addEventListener('change', async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const { out, merged, added } = Scorer.ingestPitchBook(await f.text(), BASE, scorer);
        VC = out; stats(); route();
        $('up').classList.add('on'); $('reset').hidden = false;
        $('upmsg').textContent = `Scored with ${f.name}: ${merged} updated, ${added} added (no portfolio evidence, capped at ${RB.statedMax.toFixed(2)}). Nothing left this browser.`;
      } catch (err) { $('upmsg').textContent = err.message; }
      e.target.value = '';
    });
    $('reset').addEventListener('click', () => {
      VC = BASE.slice(); stats(); route();
      $('up').classList.remove('on'); $('reset').hidden = true; $('upmsg').textContent = 'Back to public data only.';
    });
  }

  stats(); route();
});
