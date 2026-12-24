# 09 — Implementation Log, part 50

Continues `09-Implementation-Log-49.md` (part 49 at 8.0 KB after session 390). Newest last.

## Build 391 — touch / worldcode wait on state (v1.35.332, D-468)
- Session 378's smoke-time debt, slice 2 (slice 1: `hudzone`, audit 389). New `tests/waits.cjs` (`titleUp`, `inGame`,
  `until`, `settle`); `touch.cjs` lost all 60 fixed sleeps, `worldcode.cjs` 20 of 40 (the rest time a label or a key).
- Observed (alone, 4 cores): `touch.cjs` 75 → 50 s, `worldcode.cjs` 23 → 17 s, same PASS counts (39, 24), no `until`
  timed out (logged once with a probe, then removed). Where `touch` still goes: world generation ~11 s (29 New Worlds,
  ~370 ms each, the click itself), page loads ~14 s, `settle` ~6 s, the camera wait ~2 s. Next wins need fewer
  worlds per file (one world, many viewports via `setViewportSize`) or parallel workers, both in `04` Debt.
- No visual change (tests only), so no screenshot.

## Design 392 — Q-083 scored, M42 specced (v1.35.333, D-469)
- Played a clean profile on iPhone 12 touch: title, "New here?", the tutorial to "Tutorial complete", and Skip with a
  scripted greedy miner for 4 min (screenshots viewed, no page errors). A headless 15-min probe (seeds 1–3, both modes)
  buys every affordable Matrix row: all 12 ◆-only rows by 1.1–1.8 min, then the ▲ wall: longest upgrade gap 6.5 to
  > 13.9 min, ◆ idle (167 at 4 min on the phone, 443–496 at 15 min). Rewarding is the weakest of the five words.
- B-178: the anomaly hint outranks the ▲ wall line (`hint()`), so "Prisms ▲ grow past 32 cells" was hidden at 4 min.
- No haptics anywhere (`navigator.vibrate` unused). Specs S-113a…c in `07-…-59`; "a new ring or biome" cut.

## Build 393 — S-113a refract (v1.35.334, D-470)
- `refractCost` / `canRefract` (`prismwall.js`), `game.buy(id, { refract })`, the "or ◆n" button (`main.js`, `.buys` in
  `style.css`), `REFRACT_RATE` 12, Guide ▲ line names refract. B-178 fixed: the wall line sits above the knot line in `hint()`.
- The first wording (+ " · or refract ◆ at the Nexus") wrapped to 3 lines at 320 Large in both modes (`hintwrap` failed):
  shortened (D-470). New `tests/refract.cjs` (node, browser, a pacerun pair) fails on v1.35.333; `textsweep` measures the
  row at 320 Large (passes). Screenshot viewed: the dashed "or ◆59" button under each ▲-short row's price.
- `tools/pacerun.mjs`: refract on 2.0–3.7 min worst gap (12 runs), off 7.9–13.0 (Design 392: 6.5–13.9). Opening (last
  ◆-only row) 2.0–4.6 min with this bot, slower than Design 392's scratch probe (1.1–1.8).

## Audit 394 — refract / first-session / touch sweep, B-179, touch toast loop, 09 archive (v1.35.335, D-471)
- No subagent tool: sweep in-session (D-232), newest first: S-113a `refractCost` / `buy({ refract })` / the "or ◆n" row
  (base levels cost ◆ ▲ only, so dropping ▲ to 0 is exact; Overdrive / hidden Drift hull / affordable rows show none);
  320 × 568 Large Core tab screenshot viewed: both buttons 103 × 44, nothing clipped. No bug in refract.
- First session on a 320 × 568 phone: title screenshot viewed. B-179: Settings / Guide / Tutorial 39 px tall (42 Large),
  the finish card's Title too; `textsweep` missed them (row exemption). Fixed + the sweep tightened (D-471); the
  tightened sweep fails on the old CSS (5 buttons, both text sizes).
- Debt carried twice (session 378 smoke time): slice 3, touch's toast loop in one world, the file 43 → 32 s (D-471).
- Open, logged: `pacerun` Drift seeds 1 / 5 / 6 at 3.1–3.7 min (S-113c). Landscape title scrolls (411 > 320 px, old).
- D-466…D-470 match the code. Workflow review (D-138): the sweep had a blind spot its self-test never planted; rule
  kept: a sweep's self-test plants each exemption's edge too. 05 at 7.1 KB: archive it past 7.5 (`02`).
- Archives: `09` sessions 384–388 → `archive/2026-12-20-09-sessions-384-388.md`.

## Session 395 — Build: S-113b haptics (v1.35.336)
- `haptics.js` + a Settings "Vibration" row (touch devices that can vibrate). `haptics.cjs` (stubbed vibrate log): three
  breaks buzz twice at 40 / 120 ms gaps (8 ms, ≥ 90 ms apart); deposit / upgrade / hit / relit log 15, [30,40,30], 40,
  [60,50,120]; off survives a reload and logs nothing; desktop hides the row and logs nothing. Fails on the old code.
- `touch.cjs` caught 568 × 320 Settings one row too tall with the new cell (D-472 fix); screenshot viewed: 6 rows fit,
  the title beside Volume. Portrait 320 × 568 already scrolls (About row 189 px), unchanged.
- Observed: "Version history" wraps to two lines in the landscape About cell (old). Not felt here: the patterns are guesses
  until a phone play-test (Q-083 scoring session).

## Session 396 — Build: S-114a players' feedback, slice one (v1.35.337, D-473, D-474)
- M map / N mute, Esc pause menu, map up to 1200 px with the gold "You" arrow, title music + button ticks, even grid lines,
  plain upgrade text, feedback wording. The list and its order: `04-Roadmap-11.md`.
- New `menus.cjs`. On v1.35.336: no pause menu; map 560 px on a 1080p screen, 14 px of gold; 14 grid brightnesses (now one).
- The minimap arrow is 1.25× its first size: at 1× it had 22 px of solid gold against the old dot's 14.
- `spire.cjs` and `geodemap.cjs` read a map mark from 3 cells away, now under the arrow (it covers ~4 cells): they draw from 12.
- Tests that pressed Esc or N with nothing open changed their steps (`back`, `prismwall`, `bossbar`, `guide`, map tests).
- Screenshots viewed: map, pause, Core Matrix at 1920 × 1000; Settings, Feedback, pause, map at 320 × 568 Large: nothing clipped.
- Not heard here: the title bed is the Hearth's own, the tick is quieter than a pickup (`audio.cjs`); the owner judges by ear.
- Owner rule recorded: plan first, wait for an OK, all work by subagents (D-474, `CLAUDE.md`).
- 05: v1.31.312–v1.33.324 → `archive/changelog-v1.31.312-v1.33.324.md`.

## Session 397 — Design: the players' big four specced (v1.35.338, D-475)
- Play-test: screenshots of the Nexus tab, the Craft tab and a dug road with 3 Beacons (viewed: three lamps, nothing joins them),
  no page errors; a scratch probe (surgebot's mine route + shopping, every system on, 25 min): numbers in `07-Build-Specs-60.md`.
  Seeds 2 and 6 got stuck before 13 min in both modes and were left out of the counts; the bot doesn't try to solve sites, so
  "few solved" is not evidence, "not named on sight" is (read in main.js's hint line and toasts: only the Anomaly is).
- Geometry over 24 seeds: ore in the Nexus light per Radiance level; free headings for the old works' halls.
- Noticed: a placed Beacon can't be picked up (Relays, Sinks, Wards, Decoys, Geodes can); S-117a fixes it.
- `02`'s one-line history of Builds 386–396 moved word for word to `archive/2026-12-20-02-health-history.md`.

## Session 398 — Build: S-114b place ring, Geode at work, dense as stone, beam label (v1.35.339, D-476)
- New `placemenu.js`, `placeui.js` (words moved out of `main.js`, 598 → 590 lines), `beamlabel.js`; `placemenu.cjs`.
- Dense against rock, colour alone, Hearth edges under protanopia: was ΔE 2, now ≥ 25. The hatch still carries the fills.
- `densemark.cjs` and `colours.cjs` now read the hatch in place of the corner ticks (same strength: every dense cell, no other).
- Screenshots viewed: Hearth dense, ring at 1280 × 800, 320 × 568 and 568 × 320 Large, label + Geode dial. Nothing clipped.
- Found on the way: a Geode put down with no plain rock beside it never said so; the toast and the hint now do.
- Observed: a Geode inside a Relay's ring can't be picked up until the Relay is (pick-up order, old); left as is.
