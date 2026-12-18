'use strict';
// School-connections matcher. Ported from VC_Matching_Second_Brain findJHUConnections.
// Fuzzy firm-name matching only — no school-specific names belong in this file.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Connections = factory();
}(typeof self !== 'undefined' ? self : this, function () {

  const STOPWORDS = new Set([
    'capital', 'management', 'managers', 'partners', 'partner',
    'ventures', 'venture', 'fund', 'funds', 'group',
    'holdings', 'holding', 'advisors', 'advisory', 'advisor',
    'investments', 'investment', 'equity', 'operations', 'solutions',
    'sciences', 'services', 'limited', 'company', 'companies',
    'associates', 'life', 'health', 'enterprise', 'new', 'the',
    'llc', 'lp', 'inc', 'corp', 'ltd', 'co'
  ]);

  function tokenize(s) {
    return (s || '')
      .toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim().split(/\s+/).filter(Boolean);
  }

  // Edit distance with transpositions counted as 1 ("kohsla" → "khosla")
  function editDistance(a, b) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++)
      for (let j = 1; j <= n; j++) {
        dp[i][j] = a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
          dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    return dp[m][n];
  }

  // Typo-tolerant token equality: exact for short tokens, 1 edit for tokens ≥5 chars
  function tokensEqual(a, b) {
    if (a === b) return true;
    if (a.length < 5 || b.length < 5) return false;
    if (Math.abs(a.length - b.length) > 1) return false;
    return editDistance(a, b) <= 1;
  }

  // "NEA (New Enterprise Associates)" → [["nea","new","enterprise","associates"], ["nea"], ["new","enterprise","associates"]]
  function nameVariants(name) {
    const variants = [name];
    const base = name.replace(/\([^)]*\)/g, ' ').trim();
    if (base && base !== name) variants.push(base);
    const parens = name.match(/\(([^)]+)\)/g) || [];
    for (const p of parens) variants.push(p.slice(1, -1));
    const seen = new Set();
    return variants
      .map(v => tokenize(v))
      .filter(toks => toks.length && !seen.has(toks.join(' ')) && seen.add(toks.join(' ')));
  }

  // vcIsAlias: short aliases match only exactly or as full multi-token names,
  // never as a loose one-word prefix of a longer firm name.
  function namesMatch(vcTokens, firmTokens, vcIsAlias) {
    const fullVC = ' ' + vcTokens.join(' ') + ' ';
    const fullFirm = ' ' + firmTokens.join(' ') + ' ';
    if (fullVC === fullFirm) return true;
    if (vcTokens.length >= 2 && fullFirm.includes(fullVC)) return true;
    if (firmTokens.length >= 2 && fullVC.includes(fullFirm)) return true;

    const keyVC = vcTokens.filter(w => !STOPWORDS.has(w));
    const keyFirm = firmTokens.filter(w => !STOPWORDS.has(w));
    if (!keyVC.length || !keyFirm.length) return false;

    if (keyVC.length === 1 && keyFirm.length === 1)
      return tokensEqual(keyVC[0], keyFirm[0]);

    if (keyVC.length >= 2 && keyFirm.length >= 2) {
      const [small, large] = keyVC.length <= keyFirm.length ? [keyVC, keyFirm] : [keyFirm, keyVC];
      return small.every(s => large.some(l => tokensEqual(s, l)));
    }

    const [single, multi, singleIsVC] = keyVC.length === 1
      ? [keyVC[0], keyFirm, true] : [keyFirm[0], keyVC, false];
    if (singleIsVC && vcIsAlias) return false;
    return single.length >= 4 && tokensEqual(single, multi[0]);
  }

  // Connection rows whose firm matches this investor's name or aliases.
  function findConnections(vc, connections) {
    const nv = nameVariants(vc.name);
    const av = (vc.aliases || []).flatMap(nameVariants);
    const cache = {};
    return (connections || []).filter(c => {
      if (!(c.firm in cache)) {
        const fv = nameVariants(c.firm);
        cache[c.firm] = fv.some(f =>
          nv.some(v => namesMatch(v, f, false)) ||
          av.some(v => namesMatch(v, f, true)));
      }
      return cache[c.firm];
    });
  }

  return { findConnections, nameVariants, namesMatch, tokenize };
}));
