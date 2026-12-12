# 09 — Implementation Log, part 43

Continues `09-Implementation-Log-42.md` (part 42 at 7.9 KB after session 332). Newest last. Session 333 archived in audit 339 (`archive/2026-12-11-09-sessions-330-333.md`).

## Session 334 — Audit: tutorial sweep, banner placement throttled, 09 archive (v1.25.275, D-410)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): `tutorial.js`, its main.js wiring (start,
  persist, hint key, the step + toast), `tutorial.cjs` (in smoke, runStandalone). No bug found. Checked: every bank ≥ 8
  ends lessons 3 + 4 in the same frame (tutorialStep runs after update, before a Matrix buy can spend it), so no
  spend-then-stuck; pickups never expire, so 8 vein cells always give ≥ 8 ◆; no other localStorage write in a run.
- Debt carried by audit 330 fixed first (D-144): the banner measured 12 HUD boxes a frame → on show / resize / 0.25 s
  (D-410). New `bossbar.cjs` check fails on old code (320 rect reads in 60 frames; now 40).
- **B-161** (test only): the first full smoke failed `tutorial.cjs`'s touch walk (1154 / 1155; the run took 1673 s, so
  300 × 100 ms wall steps ran out on the trip home); passes alone. The walk is now bounded by game time (40 s) with a
  3000-step wall guard; same goal, no check weakened.
- D-403…409 spot-checked against the code: match. `09` sessions 324–329 → `archive/2026-12-10-09-sessions-324-329.md`.
- Workflow review (D-138): too much: none seen; the S-104a PR was tight (4 main.js lines). Too little: a gate for the
  tutorial's own reach (walk it to Done on many seeds) waits for S-104b's lessons 5–6; no change (no D-xxx).

## Build 335 — S-104b the tutorial's lessons 5–6 + the finish card (v1.25.276, D-411)
- `tutorial.js`: lessons 5 (upgrade) and 6 (Surge, one Glitch down a cut lane, sent again after a death); `tutcard.js`
  the finish card; `TUT_GLITCH_AT` in `config-2.js`. main.js 585 lines (+1).
- Observed: the node bot (8 seeds) beams the Glitch in ~1.7 s of game time once in Surge; the card at 320 × 568 Large
  fits with no scroll (screenshot viewed). `tutorial.cjs`: lessons 1–6 lines + "fires once", the bot, the card check.
- **B-162** (test only): the touch walk got stuck 1 run in 3 on the trip home (40 s, cargo 12, a tunnel corner): the
  right stick now aims home too, so the core mines its way back; 4 / 4 runs pass.

## Build 336 — S-104c the tutorial's first-run offer (v1.25.277, D-412)
- `tutoffer.js` (card `#tut-offer`), `settings.tutorialAsked`; main.js 587 lines (+2). 7 test files that start a
  clean-profile world skip the offer (`pinworld.skipOffer`, inside the seed pin); smoke's Enter start checks it + Esc.
- Observed: the card at 320 × 568 Large fits over the title, Tutorial / Skip stacked (screenshot viewed). A reload in a
  test fires pagehide and saves the running world, so the "asked once" check clears the save without one.
  `tutoffer.cjs` (in `tutorial.cjs`): 4 checks, all fail on old code (no `#tut-offer`). No bugs found.

## Session 337 — Design: the tutorial play-tested end to end; S-104d split d1 / d2 (v1.25.278, D-413)
- Played from a clean profile with the touch sticks (Playwright): 390 × 844 × 3, 320 × 568 × 1. New World shows the
  offer once; Tutorial → lessons 1–6 in order → the finish card; no page errors. Bot game time 10.6 / 14.6 / 18.1 /
  20.0 s (lesson 3, the vein, is the long one: 2.5–10.8 s). Screenshots viewed: offer, vein, Matrix, Surge, card.
- **B-163** (open → S-104d1): lesson 6 says "switch in the Core Matrix", but the mode row is below the sheet's fold at
  320 × 568 (toggle bottom 707 px, Large 819, sheet bottom 552) and 360 × 640 (657 / 624); fine at 390 × 844. The
  open sheet covers the hint slot at every size, so the line is unseen while it is open.
- Seen, kept: the "+8" bank tick stays beside ◆ 0 a few seconds after the buy (the normal tick); the Surge toast sits
  mid-screen as the Glitch comes in (the normal first-Surge toast). Q-077 stays no.
- Specs: S-104d1 (the switch in reach) + S-104d2 (the gate: median ≤ 45 s, no lesson > 30 s; 4 min could never fail).

## Session 338 — Build: S-104d1 lesson 6's Surge switch in reach (v1.25.279, D-414)
- Lesson 6 in Drift: the open Matrix scrolls the Surge button into the sheet (a frame later: the sheet is hidden while it
  renders) and pulses it cyan; any re-render clears it once Surge is on, in a normal world, or after the tutorial.
- Observed: 320 × 568 Large and 360 × 640: the button inside the sheet and the screen, alone pulsing; the tap turns
  Surge on and clears it; a normal world never pulses (screenshot at 320 Large viewed: Surge glows under Attractor).
  After the tap the hull row joins the list and the switch slides below the fold again (fine: the job is done).
- `tutorial.cjs` +2 checks, both fail on old code (switch below the sheet, no pulse). **B-163 fixed.**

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
