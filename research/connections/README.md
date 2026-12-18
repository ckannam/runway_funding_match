# School connections at the firms on each site (JHU-connections equivalent)

Researched Dec 17, 2026 from public sources only: firm team pages, firm news posts, and university pages. Each row has a `source` link to the page that states it.

## Files
| File | People | Firms |
|---|---|---|
| `cornell-runway_connections.json` | 14 | 645 Ventures, Battery, Flybridge, Lux, Pear, Precursor, Primary, Red Bear Angels, Upfront |
| `columbia-ctv_connections.json` | 8 | DCVC Bio, LifeX Ventures, SOSV, The Column Group |
| `nyu-tov_connections.json` | 9 | Alumni Ventures, B Capital, Founders Fund, SOSV |
| `ucsf-catalyst_connections.json` | 3 | a16z Bio + Health, The Column Group |
| `querrey_connections.json` | 1 | Earth Foundry |
| `all_connections_master.json` | 47 rows | Everything, including alumni at firms that aren't on that school's site yet (for example, Cornell and Columbia alumni at Clean Energy Ventures and Material Impact). Use it if a firm gets added to a site later. |

## Format
Same shape as the summer `data/jhu_connections.json` (`name, firm, connection, role, entityType`), plus one extra field, `source`. The `firm` strings match the firm names in each school's research/investor files, so the summer name matcher (`findJHUConnections`) resolves them.

Some rows are affiliations, not degrees: an executive in residence at the TTO, a faculty science partner, or an NYU tech-transfer alum. These say so in the `connection` text. The JHU file mixed the two in the same way.

## Claude Code prompt
> For each school, copy `research/connections/<id>_connections.json` to `schools/<id>/data/connections.json`. Port the JHU connections matcher from VC_Matching_Second_Brain (`findJHUConnections`, the code between the `// ── JHU Connections ──` and `// ── Search ──` markers) into `engine/`. Make the label config-driven (`config.connections.label`, e.g. "Columbia connections"). On each firm card and firm page, show the count pill and the list (name, role, connection, plus a small "source" link). Add each person to the typeahead like JHU did. Test that every row resolves to a firm on its school's site.

## Firm-level ties (no individual person, but worth a line on the firm page)
- **Red Bear Angels** is the Cornell alumni angel network: 1,000+ Cornell entrepreneurs and about 100 active investors.
- **Alumni Ventures** runs **Bleecker Street Ventures**, its NYU-alumni fund. It also runs **Purple Arch Ventures**, its Northwestern-alumni fund (Alumni Ventures isn't on the Querrey site yet).
- **645 Ventures** runs a Cornell Tech VC Fellow program.
- **JVP**'s NYC cyber hub partners with Columbia, Cornell Tech, NYU and CUNY.
- **The Column Group** backed Nilo Therapeutics, which came out of Charles Zuker's Columbia lab. Zuker is a Science Partner there.

## Not covered yet
These firms had no public bio mentioning the school, or I didn't reach them:
- **Columbia:** 2.0 Ventures, AME Cloud, Addition, Altair, Aura, Catalus, Elevate, Fathom, Fly, GC Ventures, Gigascale, IAG, Impact Science, Kyra, Logos, Matrix, Osage, Pace, Sandy Spring, SIP, Sparked, Toyota Ventures, Village Global, plus the corporates (Cisco, NVIDIA, Amazon, Xerox, Gates Foundation).
- **NYU:** AIX, Apeiron, Apple Tree, Boxer, Breakout, Draper, EcoR1, Floating Point, Forepont, Giant, Inning One, Obvious, re.Mind, Steadview, Thiel Bio.
- **Cornell:** 500 Global, Abstract, Backstage, Betaworks, Black Opal, Breyer, Brooklyn Bridge, Clocktower, Congruent (it has a Columbia MBA), Correlation, Coyote, Digitalis, Dorm Room Fund, ERA, Falcon III, Gaingels, Hanaco, Hatteras, Healthier, Heron Rock, JVP, Joyance, M13, Mindset, Nexus NeuroTech, RRE, Rho, Spark, Spero, Spider, Story, Work-Bench, XRC, YC, nvp.
- **Querrey:** Portal, Lateral, Creative Ventures, Beta Lab, Kyto, 2Flo, IA Ventures, KdT, Good Growth, AlleyCorp (its bios aren't on its team pages).
- **UCSF:** KdT, Dolby, Two Bear, SV Health/DDF, YC.

Many of these firms don't publish education on their team pages. The JHU list (827 people) came from PitchBook's People data, which is why it was so much bigger.
