# 04 — Roadmap, part 9: Debt (continued)

Continues the Debt list of `04-Roadmap-4.md` (7.8 KB at audit 324). Audits add here; fixes move to
`archive/2026-11-24-04-debt-done.md` word for word.

## Debt
- **Audit 330** (sweep in-session, D-232: S-103a…c2 `triad.js`, `triadview.js`, `bossbar.js`, the boss / Heart music
  layers, 320 × 568 banner; fixed: B-159 the Triad homing forever behind a walled cell, B-160 the Heart-bare tone heard
  from the Nexus, the 26 test files → `runStandalone` + a `docs.cjs` gate, D-403; audits 319 / 324 entries → done
  archive). Open: `updateBossBar` re-measures 12 HUD boxes a frame (0.28 ms at 4× CPU; place on resize / every 0.25 s
  when next touched); `drawTriad` has no off-screen cull (canvas clips it; cheap). Watch: a live Triad holds `bossAwake` (no
  weather / rifts) through its 20 s reset and walk home after the core leaves (bounded, as the bosses' rule).
- **Audit 334** (sweep in-session, D-232: S-104a `tutorial.js`, main.js wiring, `tutorial.cjs`; no bug). Audit 330's
  banner re-measure closed (D-410). Open: `drawTriad` off-screen cull (carried once; cheap, canvas clips). Watch: none new.
