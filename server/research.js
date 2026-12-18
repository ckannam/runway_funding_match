'use strict';
// Live firm research via Claude Opus 4.8 + the web_search server tool.
// Returns a firm profile in the same investor schema the static sites use, so
// engine/score.js can rank a school's startups against it unchanged.
const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from env

const STAGES = ['pre-seed', 'seed', 'A', 'B', 'C'];

function prompt(firm, domainList) {
  return `Research the venture firm / investor "${firm}" using web search, then return ONE JSON object describing it. Use only public sources (the firm's own site, press releases, reputable news/databases).

Return a JSON object with EXACTLY these fields and nothing else (no prose, no markdown fence):
{
  "name": "<canonical firm name>",
  "location": "<HQ city, region>",
  "stages": [<subset of ${JSON.stringify(STAGES)} the firm invests at>],
  "check": {"min": <typical minimum check in $M, number>, "max": <typical max in $M, number>} or null if unknown,
  "primary": [<1-3 sector keys the firm focuses on, from the allowed list below>],
  "secondary": [<0-3 additional sector keys from the allowed list>],
  "anySector": <true if the firm is sector-agnostic/generalist, else false>,
  "note": "<one factual sentence about the firm>",
  "portfolio": [
    {"company": "<portfolio company>", "domains": [<sector keys from the list>], "stage": "<one of ${JSON.stringify(STAGES)} or null>", "source": "<public URL confirming the firm backed this company>"}
  ]
}

Allowed sector keys (map the firm's focus to the closest of these; never invent keys):
${domainList}

Rules:
- Every "portfolio" entry MUST have a real public "source" URL that confirms the investment. Include 3-6 well-known portfolio companies you can source; omit any you cannot source.
- Use ONLY the sector keys listed above in every "domains"/"primary"/"secondary" array.
- If the firm clearly invests across many sectors, set "anySector": true and leave "primary" small.
- Output the JSON object only.`;
}

function extractJSON(text) {
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error('No JSON object in research response');
  return JSON.parse(m[0]);
}

// Normalize + validate the researched profile into our investor schema.
function toInvestor(firm, raw, domainSet) {
  const dok = d => domainSet.has(d);
  const stok = s => STAGES.includes(s);
  const portfolio = (Array.isArray(raw.portfolio) ? raw.portfolio : [])
    .filter(p => p && p.company && /^https?:\/\//.test(p.source || ''))
    .map(p => ({
      company: String(p.company),
      domains: (Array.isArray(p.domains) ? p.domains : []).filter(dok),
      stage: stok(p.stage) ? p.stage : null,
      source: p.source,
    }));
  return {
    id: 'researched-' + String(raw.name || firm).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: String(raw.name || firm),
    location: raw.location ? String(raw.location) : '',
    stages: (Array.isArray(raw.stages) ? raw.stages : []).filter(stok),
    check: raw.check && typeof raw.check.min === 'number' ? { min: raw.check.min, max: typeof raw.check.max === 'number' ? raw.check.max : null } : null,
    primary: raw.anySector ? [] : (Array.isArray(raw.primary) ? raw.primary : []).filter(dok),
    secondary: raw.anySector ? [] : (Array.isArray(raw.secondary) ? raw.secondary : []).filter(dok),
    anySector: !!raw.anySector,
    tags: [],
    note: raw.note ? String(raw.note) : '',
    profileVerified: false,
    researched: true,
    profileSources: [...new Set(portfolio.map(p => p.source))],
    portfolio,
  };
}

// Research a firm; returns an investor-schema object. Throws on failure.
async function researchFirm(firm, taxonomy) {
  const domains = taxonomy.domains;
  const domainSet = new Set(Object.keys(domains));
  const domainList = Object.entries(domains).map(([k, d]) => `  "${k}" = ${d.label}`).join('\n');

  let messages = [{ role: 'user', content: prompt(firm, domainList) }];
  for (let i = 0; i < 6; i++) {
    const resp = await client.messages.create({
      model: 'claude-opus-4-8',
      max_tokens: 3000,
      thinking: { type: 'adaptive' },
      output_config: { effort: 'medium' }, // faster than the default high; fine for extract
      tools: [{ type: 'web_search_20260209', name: 'web_search', max_uses: 5 }], // bound search rounds (latency)
      messages,
    });
    if (resp.stop_reason === 'pause_turn') {
      messages.push({ role: 'assistant', content: resp.content }); // resume server-tool loop
      continue;
    }
    const text = resp.content.filter(b => b.type === 'text').map(b => b.text).join('\n');
    const raw = extractJSON(text);
    return toInvestor(firm, raw, domainSet);
  }
  throw new Error('Research did not converge');
}

module.exports = { researchFirm };
