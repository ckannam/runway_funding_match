# Grant checker for every school (JHU Grant Finder, generalized)

Researched Dec 17, 2026. This folder turns the summer JHU Grant Finder (`ckannam/jhtv-grant-finder`, `grant_engine.js`, 28 grants written as code) into **data plus one shared engine**, so every school page gets a grant checker that works like the JHU one.

## What's here

| File | What it is |
|---|---|
| `national.json` | 22 programs every school shares: NIH SBIR/STTR, FDA/CDC, NSF, ARPA-H, DoD, DARPA, DOE, ARPA-E, BARDA, CARB-X, VA, NIH BRAIN, AHA, Alzheimer's Assn, MJFF, CF Foundation, National MS Society, Blood Cancer United TAP, Wellcome Leap, Burroughs Wellcome, Activate |
| `state_NY.json` | PowerBridgeNY, NYSERDA Commercialization + R&D, NY Ventures Pre-Seed/Seed Matching, NYS Innovation VC Fund, NYS Biodefense Fund (closed, watch), LifeSci NYC |
| `state_CA.json` | CIRM, CalSEED, Cyclotron Road, QB3 $100K awards |
| `state_IL.json` | Illinois INVENT, Illinois SBIR/STTR Match, Illinois Innovation Vouchers, Chain Reaction Innovations (Argonne) |
| `univ_<school>.json` | Each university's own funds, flagged `internal: true` (Cornell Ignite x3 + Runway; Columbia BiomedX / TRx / ACT / Hudson Heights / Materialize NY / PORTENT / SEAS STAR; NYU Tech Venture Program / TAC / THEI / Therapeutics Alliances / MedTech Prototyping / Innovation Venture Fund; UCSF Catalyst / InVent / Weill; Northwestern N.XT / Ryan Fund / NUCATS / AI4Health) |
| `assembled_<school>.json` | **What Claude Code copies into `schools/<id>/data/grants.json`**: national + that state + that university (29–36 grants each, 61 unique) |
| `startup_grant_profiles.json` | Pre-filled questionnaire answers for every cohort startup (all 5 schools), so each startup page shows its grant screen without anyone filling in the form |
| `build_grants.py` | Source of truth. Edit grants here, rerun, and every JSON regenerates |
| `profiles_and_eval.py` | Reference evaluator in Python plus a check run across all cohorts. **The JS engine must give the same results.** |

The JHU-only programs (TEDCO, MII, BII, MSCRF, Maryland Momentum, JHU-Coulter) are left out on purpose. They stay in the JHU tool.

## Grant record

```json
{ "id": "il_sbir_match", "title": "...", "org": "...", "cat": "Federal | State: NY | City: NYC | Regional | University | Fellowship | Disease Foundation | Private Foundation | Private",
  "scope": "national | NY | CA | IL | <school id>", "internal": false, "sectors": ["energy", "..."],
  "amount": "...", "deadline": "...", "status": "open | cycle | upcoming | closed-watch | verify",
  "applyUrl": "...", "linkChecked": true, "sources": ["..."], "lastVerified": "2026-12-17", "hideInPreCo": false,
  "baseStatus": "eligible",
  "rules": [ { "field": "stateBased", "pass": ["yes"], "warn": ["planning"], "fail": ["no"], "blank": "warn", "other": "pass",
               "msg": { "pass": "...", "warn": "...", "fail": "...", "blank": "..." } } ],
  "notes": [ { "t": "warn | pass | info", "x": "...", "downgrade": true } ] }
```

## Engine (port `evaluate()` from `profiles_and_eval.py` to `engine/grants.js`)

For each rule, read `d[field]`:
- **Blank:** use `rule.blank`. If that is `warn`, the result is a **to-confirm** item, which counts toward *likely*, not *conditional*.
- **Value in `fail`:** the grant is *ineligible*.
- **Value in `warn`:** *conditional*.
- **Value in `pass`:** passes.
- **Any other value:** use `rule.other` (default `pass`).

Notes with `downgrade: true` make the grant at least *conditional*. In messages, replace `{UNIVERSITY}` with the school's short name.

Statuses, worst wins: **eligible < likely < conditional < ineligible**. "Likely" is new compared with JHU. It means nothing failed or warned and the only gaps are unanswered questions. Without it, almost every pre-screen showed "conditional" because the founders' details (U.S. ownership, entity type) aren't public.

As in JHU, never filter inside the engine. `hideInPreCo` grants go in a collapsed "Advanced programs" section when stage = ideation/forming, and `status: closed-watch` grants show a grey "Closed, watch for next round" pill.

## Questionnaire fields (generic version of JHU's 17)

Field ids must match the keys rules use:

| id | options |
|---|---|
| ventureStage | ideation, forming, pre_seed, seed, series_a, growth |
| entityType | c_corp, llc, partnership, sole_prop, none |
| technologyType | therapeutic, device, diagnostic, digital_health, life_tools, synbio, energy_climate, materials_chem, quantum_semis, ai_software, cyber, robotics_hardware, consumer, other |
| diseaseArea | none (not medical), cardio, neuro_degen, neuro_other (epilepsy/stroke/TBI/psychiatric), ms, cancer, blood_cancer, infectious, amr, kidney, eye, pain_addiction, autoimmune, womens, peds, rare, cf, veterans, other |
| regenMed | stem_cell, gene_therapy, neither |
| affiliated | yes / no, labelled "Lead inventor is at {UNIVERSITY}?" |
| nyuCampus | wsq, grossman, abudhabi, shanghai (NYU config only) |
| leadRole | faculty, postdoc, phd_student, student, staff, external |
| disclosed | yes / no, labelled "Invention disclosed to {TTO name}?" |
| licensing | unlicensed, lt12, gt12, noip |
| stateBased | yes, planning, no, labelled "{STATE}-based?" from config |
| cityBased | yes / no (NYC / SF / Chicago, from config) |
| teamSize | founders_only, 1_5, 6_15, 16_50, over_50 |
| dilutive | 0, lt500k, lt1m, lt2m, lt5m, gt5m |
| vcMajority | yes / no |
| usOwned | yes / no (majority U.S.-owned, required for SBIR) |
| founderUSPerson | yes / no (U.S. citizen or permanent resident) |
| sedi | sedi, rural, both, none |
| hasSbirPhaseI | yes / no |
| hasPrototype | yes / no |

Add to each school's `config.yaml`:

```yaml
grants:
  state: NY            # CA for UCSF, IL for Querrey
  stateName: New York
  city: New York City  # San Francisco / Chicago
  university: Columbia # short name for {UNIVERSITY}
  ttoName: Columbia Technology Ventures
```

## Claude Code prompt (paste as-is)

> Read `research/grants/README.md`. Build the grant checker into the funder-match framework:
> 1. Add `engine/grants.js` with `evaluateGrant(grant, answers, ctx)` and `evaluateAll(grants, answers, ctx)`, ported exactly from `evaluate()` in `research/grants/profiles_and_eval.py` (statuses eligible / likely / conditional / ineligible; `{UNIVERSITY}` substitution; never filter).
> 2. Copy `research/grants/assembled_<id>.json` to `schools/<id>/data/grants.json` for cornell-runway, columbia-ctv, nyu-tov, ucsf-catalyst, querrey (use your local folder ids if they differ). Replace Cornell's old 6-grant file.
> 3. Copy each school's block from `startup_grant_profiles.json` to `schools/<id>/data/grant_profiles.json`. On each startup page, replace the old grant list with a "Grant screen" panel: grants grouped Eligible / Likely / Conditional (collapsed: Not eligible), each card showing amount, deadline, status pill, reasons (pass / warn / todo / fail icons), an Apply link, and an "Internal to {UNIVERSITY}" tag when `internal` is true.
> 4. Add a "Grant checker" page (`#/grants`) with the questionnaire from the README field table, using the labels from `config.grants`. Empty form = browse mode (catalog, no statuses), like JHU. Write answers to the URL hash so a startup page can deep-link with its profile prefilled.
> 5. Add `config.grants` to each school config (values in the README).
> 6. Tests: port the check run in `profiles_and_eval.py` into a node test that loads every school's grants and profiles and asserts the JS engine matches the Python results, plus 4 spot checks (Zip Therapeutics → bcu_tap likely; Immunectra → nmss eligible; NylaNova → nih_sbir ineligible; Custos → nsf_sbir conditional). Keep the existing 15 tests passing.
> 7. Show `lastVerified`, plus a small "link not yet checked" marker when `linkChecked` is false.

## What I couldn't confirm (check these before you send outreach)
- Status: verify: PowerBridgeNY (latest public call pages are old), LifeSci NYC funds, Materialize NY, PORTENT.
- Closed, watch for the next round: ARPA-H SBIR (FY26 closed July 10, 2026), NYS Biodefense Fund, Activate 2027, Illinois Innovation Vouchers (window closed Nov 6, 2026), UCSF InVent.
- `linkChecked: false`: apply links I built from the program's site rather than copied from a search result (CIRM, CalSEED, Cyclotron Road, NMSS, Blood Cancer United, LifeSci NYC, CRI, Runway, ACT, TRx, DoD SBIR, sbir.gov). They need one click each.
- Copied from the JHU tool without rechecking: DoD, DARPA, DOE, BARDA, CARB-X, VA, AHA, Alzheimer's Assn, MJFF, CF Foundation, Wellcome Leap and Burroughs Wellcome amounts.
- The NIH Phase I budget is written as "~$300K, check the NOFO". The reissued omnibus changed budget guidance and I didn't confirm the exact cap.
- Profiles are my reading of public one-line descriptions. Founders' details (U.S. ownership, entity type, money raised) are left blank on purpose, so those grants show as *likely* instead of guessing.
