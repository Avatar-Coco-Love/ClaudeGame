# 09 — Implementation Log, part 41

Continues `09-Implementation-Log-40.md` (part 40 at 7.0 KB after session 316); sessions 317–318 archived in audit 324 (`archive/2026-12-07-09-sessions-314-318.md`), 319–323 in audit 330 (`archive/2026-12-10-09-sessions-319-323.md`). Newest last.

## Session 324 — Audit: B-158 lean build ratio, 09 + changelog archives (v1.24.265, D-391)
- **B-158** fixed: the old code read Knotted 1.151× alone (cap 1.15). Profile: every site draw copied
  `[...taken, ...out]` a try; knot tries scanned all sites. Now no copy, knots test a near-grid (D-391): ≤ 1.09×
  (Knotted 1.02–1.05). Site hash over plain + 4 leanings × 160 / 256 × 16 seeds equal before / after.
- No subagent tool: sweep in-session, newest code first (D-232): `seam.js`, `seamview.js` (load / snap / pay paths,
  caps at the bend, map marks): clean. D-387…390 checked against the code: match.
- Archive: sessions 314–318 → `archive/2026-12-07-09-sessions-314-318.md`; changelog v1.21.238–v1.22.251 →
  `archive/changelog-v1.21.238-v1.22.251.md` (`HISTORY_PARTS`). Debt continues in `04-Roadmap-9.md`.
- Workflow review: a flaky gate near its cap waited three sessions for a five-line fix → D-391. Next: Build 325.

## Session 325 — Design (owner-directed, D-392): M32 the Triad specced (v1.24.266, D-393, D-394)
- Play-test: `bossrun.mjs` top build 8 seeds: Crucible Drift med 0.67 / Surge 0.69 min (1.055, 0 deaths, 77 burns);
  Gyre 0.69 / 0.66 (0.954); mid Crucible 1.13 / 1.56 (1.39, Surge deaths med 1). `BOSS_SHOT` viewed: a small lit room.
  Seen: both bosses stand still; the fight is ~40 s of stand-and-beam once the rule is known.
- Specs `07-Build-Specs-47/48`: S-103a (Drift form end to end, save 43), b (Surge), c (reads), d (gate: 1.5–2× the
  Crucible's time). D-393 lifts M14's "roaming boss" cut for this boss; D-394: M32 → v1.25, M31 → v1.26 (D-357).
- Observed: the beam stops at rock, so a Node over rock is shielded twice; S-103a's probe must show a tunnel fight
  still opens Nodes along the open line (TRIAD_R / TRIAD_SPIN are the knobs). Map mark kept apart from the chord's
  three dots (hexagon). Q-074 / Q-075 opened. No code changed; no bugs. Next: Build 326 S-103a.

## Session 326 — Build: S-103a the Triad's Drift form (v1.24.267, D-395…397)
- `triad.js` (rise, Heart steps, Nodes, tethers, rules 1–3, reset, shove, loot, basic draw over the dark), hooks in
  game / render / spitter (`beamFoes`) / main (toast), TRIAD_* in `config-2.js`, save 43 `triad`. `tests/triad.cjs`
  (8 checks, smoke), `colours.cjs` Triad pairs (Calx by shape: ΔE 13 under tritanopia).
- Probe (scratch bot, Drift, 8 seeds): lair 33 s top / 75 s mid (one stall); 1-cell tunnel 74 s top / 144 s mid, Nodes
  open 85 %: the beam reaches them along the tunnel's line, so TRIAD_R / TRIAD_SPIN stay. Shot viewed: in a tunnel
  three dashed tethers and hollow Nodes; drawn under the light it read as a faint shape (moved over the dark).
- Owner feedback recorded: bosses read as terrain → S-103c1 (all three, D-396); tutorial → candidate, Q-076 (D-397).
  No bugs. Next: Design 327.
