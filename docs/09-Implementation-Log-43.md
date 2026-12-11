# 09 — Implementation Log, part 43

Continues `09-Implementation-Log-42.md` (part 42 at 7.9 KB after session 332). Newest last.

## Session 333 — Build: S-104a the tutorial arena + lessons 1–4 (v1.25.274)
- `tutorial.js` (new): `makeTutorial(g)` cuts a fresh 160 Drift world: rock in [6.5, 14), a bedrock band [14, 15.5),
  an 8-cell crystal vein at a seeded bearing (`'tut-vein'`), anomaly sites inside void. `tutorialStep` / `tutorialLine`:
  lessons 1–4 on realized state (moved 3 cells, mined 3, ◆ carried + banked 8, banked 8), "n / 6 · …" in the hint slot;
  then "Done · ≡ → Title to leave" and a "Tutorial complete" toast, once. Numbers `TUT_*` in `config-2.js`.
- Title: `#tutorial-btn` in the Settings / Guide row. `persist()` skips `game.tutorial`; weather / rift updates return
  on it. main.js 580 → 584 lines; no `game.js` / `render.js` lines.
- `tutorial.cjs` (runStandalone, in smoke): 64 seeds (ring closed 8-connected, vein reachable, nothing else inside,
  chamber intact), lesson order on 2 seeds, no weather / rift in an hour; browser: planted save byte-equal after a
  tutorial (deposit, page hide, ≡), Continue loads it; lessons 1–4 walked by touch sticks at 390 × 844 (~10 s);
  320 Large title row on one line. Fails on old code: no `tutorial.js` / `#tutorial-btn`.
- Observed (screenshot 390 × 844): the vein sits just below the chamber in the Nexus light, the line at the bottom.
  Found while building: lesson 3 on cargo alone could soft-lock after an early trip home → carried + banked (D-409).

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
