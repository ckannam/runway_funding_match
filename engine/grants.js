'use strict';
// Grant eligibility engine. Ported exactly from research/grants/profiles_and_eval.py evaluate().
// Pure rules math — no school-specific names or data belong in this file. Never filters.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Grants = factory();
}(typeof self !== 'undefined' ? self : this, function () {

  const RANK = { eligible: 0, likely: 1, conditional: 2, ineligible: 3 };
  const worse = (a, b) => (RANK[a] >= RANK[b] ? a : b);

  // Returns { status, notes:[{t,x}] }. ctx.university substitutes {UNIVERSITY} in messages.
  function evaluateGrant(g, d, ctx) {
    const uni = (ctx && ctx.university) || '';
    const sub = s => String(s).replace(/\{UNIVERSITY\}/g, uni);
    let status = g.baseStatus || 'eligible';
    const out = [];
    for (const r of (g.rules || [])) {
      const v = d ? d[r.field] : undefined;
      let kind;
      if (v === '' || v == null) {
        kind = r.blank || 'warn';
        if (kind === 'warn') kind = 'blank';           // unanswered -> "to confirm", counts toward likely
      } else if ((r.fail || []).includes(v)) kind = 'fail';
      else if ((r.warn || []).includes(v)) kind = 'warn';
      else if ((r.pass || []).includes(v)) kind = 'pass';
      else kind = r.other || 'pass';
      const msgs = r.msg || {};
      const m = (msgs[kind === 'blank' ? 'blank' : kind]) || (kind === 'blank' ? msgs.warn : '') || '';
      if (kind === 'fail') status = 'ineligible';
      else if (kind === 'warn') status = worse('conditional', status);
      else if (kind === 'blank') status = worse('likely', status);
      if (m) out.push({ t: kind === 'blank' ? 'todo' : kind, x: sub(m) });
    }
    for (const n of (g.notes || [])) {
      if (n.downgrade) status = worse('conditional', status);
      out.push({ t: n.t, x: sub(n.x) });
    }
    return { status, notes: out };
  }

  function evaluateAll(grants, d, ctx) {
    return (grants || []).map(g => {
      const r = evaluateGrant(g, d, ctx);
      return { grant: g, status: r.status, notes: r.notes };
    });
  }

  return { evaluateGrant, evaluateAll, RANK };
}));
