# 02 — Current Status & Next Step

_Last updated: 2026-12-06_ · **Session counter: 311** · **Version: v1.23.252**
**Scope (D-119, `01`):** M1–M26, M28, M29 ✅ (v1.0 = M5 … v1.19 = M24 Seep, v1.20 = M25 Bolide, v1.21 = M26 Temper, v1.22 = M28 Knot, v1.23 = M29 Leanings; milestones in `04`). Balance: S-86 (D-269). M21–M25: D-271…313. Grow: S-93a / b ✅ (D-304…307). M25 ✅ (D-300…313), M26 ✅ (D-312…328). M27 Store (owner, D-322…327, `07-…-37/38`, owner steps `11`). M28 Knot ✅ (D-356…367, `07-…-41/42`, `04-Roadmap-8`). M29 Leanings ✅ (D-371…376, `07-…-43`).

## What's real right now
- Static web game (vanilla JS ES modules, no build), Pages from `main`. A seeded 256×256 world (old saves 160, growable),
  Drift and Surge as equals, mining → Core Matrix / Nexus / Research / Crafting, ring sites (Spires, Vaults, Seeps,
  Chords, Bolides, Temper veins …), Ending + New Cycle, Settings / Guide / Version history / Feedback.
- **The per-system index (one line each, with S-n / D-n / file) is `08-Systems-Reference-4.md` + part 5 (new lines)** (moved word for word
  in audit 274); system detail in `08`, `08-…-2`, `08-…-3`. Update a system's line there, not here.
- Save: format 40 (`lean`), old formats upgraded on load (`save.js`, `saveformat.cjs`, D-221).
- History: `05`, `06` (part 57 from D-371; last D-376), `03` (Q-xxx), `09` (tail `09-…-40`). "continue": `10` (D-136).
- Specs (1 PR each, D-063): S-1…S-92c, S-94a…d, S-95, S-96a…d, g1, S-97a…c built (D-346, `07-…-39`, HUD buttons; c: D-350); S-98a…c built (D-351, D-358, `07-…-40`); S-99a, b1, b2, b3, b3b, c built (D-360, D-361, D-363, D-365, D-366: `knotrun` gate, pay cut; D-367 legend row): M28 ✅; S-100a, b, c built (D-373, D-375, D-376: `leanrun` gate): M29 ✅ (d: D-342, package id a placeholder until Q-067; g1: D-344, pictures `node tools/storeshots.cjs` → `store/`); g2 waits (D-341); B-147 fixed (D-343), B-148 closed (D-345), B-150 fixed (D-349), B-151 fixed (D-353) (exceptions: `08-…-4`). No file > 600 lines.

## Verified / Health
- `node tests/smoke.cjs`: all passing, ~500 s+ (gates beside it, TIME lines; D-166). Perf: `tools/perf.cjs` (`VP=phone`, D-160).
  Test New World: `newWorld` (`pinworld.cjs`, D-188). Swallowed waits: `node -r ./tools/waitprobe.cjs`.
- Audit 284: B-149 fixed (D-348); Build 285: S-97b, B-150 (D-349); Build 286: S-97c desktop HUD (D-350); Design 287: HUD play-test passed, S-98a…c (D-351/352); Build 288: S-98a (D-352); Audit 289: B-151 (D-353), 09 archive; Build 290: owner ask, ♪ ≡ beside the map on portrait phones (D-354); Build 291: S-98b; owner lifts the gameplay hold (D-355); Design 292: M28 the Knot planned (play-test: a 1-cell moat drives round, D-356/357); Build 293: S-98c desktop ✦ strip inline (D-358); Audit 294: toasts → `toast.js`, `hudzone.cjs` fold drift (D-359); Build 295: S-99a knots (`knot.js`, D-360); Build 296: S-99b1 knot look / outline / sounds (`knotview.js`, D-361; `08-…-4` full: next line → part 5); Design 297: knots play-tested, B-152 / B-153 → S-99b2 (D-362); Build 298: S-99b2 tie marks, quiet graze (D-363); Audit 299: knot sweep clean, `knotTaken` dedupe (D-364), 09 + changelog archives; Build 300: S-99b3 knot map mark + Guide row, legend row split off (22 kinds: Large 6 lines at 320, Q-070, D-365); Build 301: S-99c `knotrun` gate, `KNOT_PAY` cut (d1 1.23 / 1.04 of the mine, D-366); Design 302: Q-070 → D-367 (Large 320 may take 6 legend lines), S-99b3b specced, knots play-tested at the new pay (no bugs); Build 303: S-99b3b Knot legend row (6 lines only at 320 Large), M28 ✅ (v1.22); Audit 304: B-154 v1.22 named M28 in Version history + a check (D-368), 09 / changelog archives; Build 305: one site pass in Game (`siteChain`, D-369: same sites, 17.8 → 16.0 ms node); Build 306: world / site setup → `worldsetup.js` (D-370; game.js 565 lines); Design 307: M29 Leanings specced (S-100a…c, probe: one family × 2 fits), B-155 (cargo-full said twice) → Audit 309; Build 308: S-100a Leanings pick (`lean.js`, `leanui.js`, save 40, D-373); Audit 309: B-155 cargo full said once by the hint (D-374), 09 archive, sweep clean; Build 310: S-100b leaning read (`leanview.js`, D-375); Build 311: S-100c `leanrun` gate, x stays 2, M29 ✅ (v1.23, D-376). Debt: `04-Roadmap-4.md`.

## Next step (one thing)
Design 312: play-test a leaning world of each kind (New Cycle → pick → read → a few sites), then plan the next
milestone (M27's e / f / g2 still wait on Q-067 / Q-068): pillars-first, specs in a new `07-…-44`, roadmap in `04-Roadmap-8`.
