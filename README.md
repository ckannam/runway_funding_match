# Runway funder match

A static page that ranks early-stage investors and grant programs for each startup in Cornell Tech's Runway program (2025 and 2026 cohorts).

- **Live site:** served by GitHub Pages from the `main` branch.
- **Data:** public sources only, listed on the page. Licensed database exports (PitchBook, Crunchbase) must never be committed; `.gitignore` blocks CSV and XLSX files.
- **Scoring:** rubric v2 from the JHTV VC-matching tool: `Fit = 0.55·Portfolio + 0.30·Stage/check + 0.15·Sector`, with portfolio credit saturating as `1 − e^(−credit/3)`.

Built by Cole Kannam, Duke '27.
