# Funder Match

Static funder-matching sites, one per school. No server or database: `build.js` turns config plus data into one page per school, and GitHub Actions publishes `dist/` to GitHub Pages.

Live: https://ckannam.github.io/runway_funding_match/ (redirects to `cornell-runway/`)

## Layout

```
engine/
  score.js        rubric math + PitchBook CSV parser. No school names (a test enforces this)
  app.js          the page's behaviour (catalog, funding profiles, investors, grants, method)
  template.html   page layout with {{placeholders}}
  style.css       the "institutional dossier" UI; colors come from each school's theme
  taxonomy.json   the 11 sectors: labels, colors, keywords for sector matching
rubrics/
  v2.json         weights, stage/check credit, tier cutoffs, tie rule (from the JHTV Second Brain)
schools/
  cornell-runway/
    config.yaml   name, theme colors, page copy, badge text, popular chips
    data/         startups, investors (with public portfolio evidence), grants, overrides, sources
    one-pagers/   .docx briefs served from the site
    onepager-src/ generator for those briefs (node gen.js)
  jhtv/           draft stub (skipped unless `node build.js --all`)
build.js          loops over schools/, writes dist/<school>/
```

## Commands

```
npm ci
npm test              # rubric math, ranking, build, and a check that nothing private is tracked
node build.js         # non-draft schools -> dist/
node build.js --all   # include drafts
```

To preview: `cd dist && python3 -m http.server`, then open http://localhost:8000/cornell-runway/.

## Adding a school

Copy `schools/jhtv/`, rename the folder and `id`, fill `config.yaml` and the four data files, drop `draft: true`, run `npm test`.

## Data rules

- Every portfolio entry needs a public source URL; the build fails without one.
- `homeDeal` on a portfolio entry marks a round in a company from the school's program and drives the "Backed a … startup" badge and the tie-break.
- Database exports (PitchBook etc.) stay in `schools/<id>/data/private/`, which is gitignored. Use them to find deals, then publish only what press releases or news confirm. The site's upload button reads an export in the viewer's browser and never sends it anywhere.
