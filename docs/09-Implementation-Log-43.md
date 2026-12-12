# 09 — Implementation Log, part 43

Continues `09-Implementation-Log-42.md` (part 42 at 7.9 KB after session 332). Newest last. Session 333 archived in audit 339 (`archive/2026-12-11-09-sessions-330-333.md`); 334–338 in audit 344 (`archive/2026-12-12-09-sessions-334-338.md`).

## Session 339 — Audit: tutorial sweep clean, the Triad culled off screen, 09 archive (v1.25.280, D-415)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `tutcard.js` (the finish card,
  `tutorialMatrix`), `tutoffer.js`, their main.js wiring (New World → offer → Skip comes back; the card's New World
  keeps a confirm-cancel), `tutorial.cjs` (bounded by game time / frames, no wall-clock walk). No bug found. Checked:
  the Surge button is static HTML (never null); `renderPanel` is event-driven, so lesson 6's scroll never fights the
  player's own; leaving at step 6 leaves the pulse on a hidden button, cleared by the next render before any open.
- Debt carried by audits 330 + 334 fixed first (D-144): `drawTriad` had no off-screen cull → padded box vs view (D-415).
  New `triadview.cjs` check fails on old code (`[[null,true],[null,true]]`), passes now. Audits 330 / 334 debt → done.
- D-410…414 spot-checked against the code (banner every 0.25 s, card / offer wiring, `.tut-pulse`): match.
  `09` sessions 330–333 → `archive/2026-12-11-09-sessions-330-333.md`.
- Workflow review (D-138): too much: none seen. Too little: a 6-line cull rode two audits as "cheap" (D-144 caught it,
  as meant). No change (no D-xxx).

## Session 340 — Build: S-104d2 `tutorialrun` gate, Guide row, M33 ✅ (v1.26.281, D-416)
- `tools/tutorialrun.mjs`: 32 / 32 finish, median 8.8 s, range 6.8–12.2 s, lesson max 0.6 / 3.2 / 6.0 / 2.0 / 0.0 /
  2.1 s; fails with lesson 6's Glitch unsent. ~1 s wall time. `tutorial.cjs` + `guide.cjs` checks.
- Observed: a far-end-only walk leaves 7 ◆ on 11 / 32 seeds (one column untouched); a chase from off the lane's axis
  pins core and Glitch either side of the chamber wall (3 / 32). Bot routes round both (D-416); a player sees them.
- **B-164** (fixed): the Guide's Seep, Bolide, Temper, Knot, Seam and Triad rows had no CSS (16 px ink, no margin);
  now one row style. Check fails on old code (`g-tut:16px`). Screenshot at 360 × 640 viewed.

## Session 341 — Build: S-102d the "Grained" leaning, M31 ✅ (v1.27.282, D-417)
- Fifth leaning `grained` (seams × 2) in `config-2.js`; `leanrun` seam row; Guide line + `MINOR_NAMES` 1.27; `lean.cjs`:
  offer 38–42 % over 4 000 seeds, Grained seams a ring, Grained / format-42 save round trip, chooser card at 320 Large.
- Observed: `seamrun --lean=grained` 32 seeds PASS in 2 min (Surge ÷ Drift 0.942, 0 / 1 snaps, 3 Surge deaths);
  build 1.090×. A crowded Veil holds 3–5 seams in 4 of 256 doubled rings (seed 2·104729+7 at 160: 4), so the spec's
  "≥ 5 every ring" became a share (D-417). Chooser screenshot at 320 × 568 Large viewed: two-line card, glyph shown.
