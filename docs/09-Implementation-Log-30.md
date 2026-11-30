# 09 — Implementation Log, part 30

Continues `09-Implementation-Log-29.md` (near the 8 KB cap). Newest last.

## Session 215 — Build: S-79d2 Weave read at 32 seeds; bounds out of band, report only (v1.14.156, D-262)
- The add-on first (D-253): `huntrun --no-echo --weave --seeds=32` (4.5 min, 4 runs side by side on 4 cores). Saving
  Drift −31.9 %, Surge −24.5 % (FAIL), floor ok (with the Weave 10.2 / 14.8 %), sealed 612, 215 later reached the core.
  The 16-seed gate run with `--weave` (Decoy, Feint): −7.4 / −24.9 %; its cost, Decoy and Feint verdicts still PASS.
- Knobs, one at a time, 32 seeds (copies of `src` / `tools` in the scratchpad): `WEAVE_LIFE_S` 30 −26.8 / −28.3,
  60 −41.4 / −23.4; `WEAVE_BOT` 3 −30.1 / −39.1, 8 −65.5 / −34.3. More cells only cost more ◆; none is in band.
- Why: each Weave run lays ~27 cells (27 ◆, ~2.7 % of a ~1000 ◆-eq haul) and Drift hull falls only 3–13 %. New
  report part on the bounds line, "◆ refunded": Drift 7.0 %, Surge 3.2 % at 32 seeds. The price is most of the loss;
  the seal itself saves little, Drift twice Surge. Q-052 reopened for Design 217 (no tuning here, D-253).
- Seen: the plain 32-seed pooled band reads Drift / Surge 0.653 (Kiln Surge 24.9 % vs Drift 10.3 %), while smoke's
  16-seed run reads 0.955. Same pattern as the reach (D-261): Q-056 for Design 217, no change here.
- Check: `weave.cjs` S-79c row now needs the "◆ refunded … (report, not gated: D-262)" part (the old line has none, so
  it fails on v1.14.155). M20 not closed; VERSION 1.14.156. Full smoke 812 / 812.

## Session 216 — Build: S-81 Guide (v1.14.157, D-263)
- `guide.js`: nine cards (glyph, name, one line, the bound key via `keys.K`), Drift / Surge from `MODES`, resources
  (● ≈ ⬟ once held). `#guide` dialog, Escape / ✕ / backdrop close, focus returns to the title's Guide button.
- Unlocks read the live game (≡ → title) or the save (`store.read()`), so a Continue player sees theirs before playing.
- Seen (390 × 844 screenshot, viewed): fits without horizontal scroll; dim cards read as locked, glyphs still legible.
- `guide.cjs` (in smoke): state from a save and a Game alike, opens from title and ≡, a rebind (scan → G) shows, five
  dim cards for a fresh player, Escape + focus, phones 320×568 / 844×390 / 390×844 × Large: no overflow, text ≥ 12 / 15,
  no keys on touch. Fails on v1.14.156 (no `#guide-btn`). Measured: Large 12 px text was 14.4 px, so Guide text is 13 px.

## Session 217 — Design: Q-052 / Q-056 closed, S-85 / S-86 specced (v1.14.158, D-264 / D-265)
- Q-056: `huntrun --no-echo --seeds=32 --v` per ring (3 side by side), then a bootstrap over seeds (scratch script):
  pooled 0.653, 90 % interval 0.48–0.91, seeds 1–16 0.998 vs 17–32 0.421. The smoke pass is a draw; Kiln Surge
  (24.9 %, 275 contacts × 25.7 hull, 52 heal trips) is the gap. S-86: a far-ring knob at 32 seeds, then the gate moves.
- Q-052: the Weave bot sealing close (≤ 3 cells, scratch copy, 32 seeds a ring): fewer cells, no better (Surge Shoal /
  Kiln +2.6 / +3.6 pts of cost). Free cells: Drift saves 14–32 %, Surge ≤ 0. Play-test (Playwright, Kiln Surge, max
  build, a Tracer + 3 woven cells; screenshot viewed): in an open cave two cells seal nothing, the HUD shows "Weave Q".
  So the saving is a report (D-264); the rule change is a refund on self-opening (S-85), which closes M20.
- Docs only: `06-…-40`, `07-…-27`, `03`, `04-…-6`, `02`. No code; smoke run for docs checks.

## Session 218 — Build: S-82 map zoom + pan (v1.14.159, D-266)
- `mapgesture.js` (new): pan / pinch / wheel on the map view, ⌖ re-centre; `miniWindow` and `drawMinimap` take a view.
- `mapzoom.cjs` (smoke, real CDP touches, 390×844 + desktop): pinch 160 → 80 about the middle, a drag moves the centre
  ≈ 100 px of map and closes nothing, 32-cell floor dragged to all four corners stops at the edge, ⌖ resets and hides,
  tap closes, reopen = default, wheel keeps the cell under the cursor, mouse drag pans, still click closes. Fails on
  v1.14.158 (no `gesture`). Screenshot (zoomed ×2, phone) viewed: the explored blob reads at twice the size.
- **B-130** (found by the corner check, fixed): after a drag that began on ⌖, Chromium sent no click for the next tap on
  it, so ⌖ did nothing. ⌖ now answers its own still pointerup; the check drags from ⌖ first.

## Session 219 — Audit: B-131 trackpad wheel zoomed the map to the floor, 09 archive (v1.14.160, D-267)
- No subagent tool: sweep in-session, newest code first (D-232): `mapgesture.js` (pointers, pinch rebase, ⌖ B-130,
  close-on-click, wheel), `guide.js` (`guideState` from a live Game and a raw save, card / ore rows). No open debt
  carried twice (D-144).
- **B-131** (fixed): every wheel event was a whole × 2 step, so a trackpad's stream of small deltas (or its pinch,
  sent as ctrl+wheel) jumped 160 → 32 in one swipe. Now 2^(Δ/100) per event, capped at one step. New `mapzoom.cjs`
  check (25 × −4 px ≈ 80 cells) reads 32 on v1.14.159, passes after.
- Checked, no bug: a gesture cut by closing the map is cleared on the next open (`show` → `reset`; `up` rewrites
  `noClose` before any click); `guideState` reads `nexusLevels` live and `nexus` from a save, old saves missing
  `lens` / `stats.lumen` read as locked / banked. D-261…D-266 match the code (reach gate 32 seeds in `gates.cjs`).
- Archived 09 sessions 204–213 word for word (`archive/2026-11-30-09-sessions-204-213.md`); 05 is 5 KB, kept.
- Workflow review: the S-82 build tested the wheel with exact 100 px notches only. Too little: input tests at one
  device's values; too much: none seen. Noted (first case): input checks should include a second device's shape.

## Session 220 — Build: S-85 the Weave refund; M20 closes (v1.15.161, D-268)
- `weave.js`: a woven cell that opens by its age gives `WEAVE_COST` ◆ back to cargo if there is room (Shard-colour
  burst + the pickup sound, no toast); beamed open, cap-retired or full cargo: nothing. `huntrun`'s Weave comment and
  gate word now say "report (D-264)". New `weave.cjs` checks (node: 45 s refund, beamed / full / retired none, Drift =
  Surge; browser: in play, ◆ back with a glint, no toast); the node one fails on v1.14.160 (back 9, not 10).
- Seen (screenshot): cyan dots where the cells stood, cargo ring back to 10.
- Read, `huntrun --no-echo --weave --seeds=32`, a ring each (report, D-264). Saving Drift / Surge: Deep −55 % / n/a
  (Surge cost without −0.4 %), Shoal −63 % / +2.1 %, Kiln −9.4 % / +4.6 %. Floor (cost with the Weave > 0) ok every
  ring and mode (6.4 / 2.5, 13.4 / 11.1, 11.3 / 23.7 %); sealed-then-reached 42 / 94 / 82 > 0. The bot still lays
  ~28 cells a run, mostly in open caves (D-264), so the refund barely moves the bot's saving; it is the player's price.
- Noted: a death keeps woven cells (since S-79a), so they refund into the fresh cargo later (D-268, kept).

Continued in `09-Implementation-Log-31.md`.
