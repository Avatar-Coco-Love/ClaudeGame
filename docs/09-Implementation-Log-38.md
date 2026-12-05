# 09 — Implementation Log, part 38

Continues `09-Implementation-Log-37.md` (part 37 at 7.9 KB after session 286). Newest last.

## Session 287 — Design: HUD play-test, S-98a…c specced (v1.21.228, D-351, D-352)
- Play-test: `HUD_SHOT` from `hudzone.cjs` at its 14 viewports; viewed 1280×720, 390×844, 1024×768, 844×390, 320×568
  and crops of ✦. All clear of the aim zone and each other; ♪ ≡ read as a pair left of (or under) the map.
- Observed: desktop ✦ count "1" sits on the S-95 strip "(+)" (absolute `bottom: 1px` vs the inline count) → S-98c.
  320×568: the ♪ ≡ / ◇ row covers the core room's top wall, not the core. Touch ✦ strip ~2 px off the border: fine.
- Q-023 settled (D-352): Keys row on touch after a hardware key press → S-98a. Design 272's history note → S-98b.
- D-351: patch slices while M27 waits on Q-067 / Q-068; no new milestone (D-322). Cut: a `main.js` split as its own slice.
- New parts: `06-Decisions-54`, `07-Build-Specs-40`, this file (37 at the cap).

## Session 288 — Build: S-98a Keys row on touch after a hardware key (v1.21.229, D-352)
- `input.js`: `sawKeys` (session only) set by a keydown outside a text field; `keysui.js` hides `#keys-row` only
  when `usingTouch && !sawKeys`. Touch HUD and touch wording unchanged.
- `keys.cjs`: a touch context (1024×768, coarse) shows no Keys row, still none after typing in Feedback, shows it
  after `KeyW` and rebinds Scanner to G. Failed on the old code (row stayed hidden). No bugs found.

## Session 289 — Audit: B-151 Keys row with Settings open, 09 archive (v1.21.230, D-353)
- No subagent tool: sweep in-session, newest code + gate tools first (D-232): S-98a `input.js` / `keysui.js`,
  `keys.cjs`. Debt carried twice: none (audit 279's `main.js` watch: 593 lines, unchanged; D-351 keeps it for a slice).
- **B-151**: `keys-row` was decided only in `opened()`; a first key (Tab) with Settings open left it hidden until a
  reopen. Fix D-353 (`onSawKeys`). `keys.cjs` check failed on the old code (`o1: false`), passes now.
- D-348…352 match the code (D-352 extended by D-353). Archive: sessions 279–283 → `archive/2026-12-04-09-sessions-279-283.md`.
- Workflow review (D-138): a flag's gate must also flip it with its view open (D-353). Too much: none seen.

## Session 290 — Build: owner ask, ♪ ≡ beside the map on portrait phones (v1.21.231, D-354)
- Owner feedback in chat took the slot before S-98b. Measured the card at 360–412 (`hudzone.cjs` bank): three
  columns end x 211 / 227, ♪ would start at 200–240. Two-column bank at 341–400 portrait → card ends 163.
- `hudzone.cjs` now wants ♪ ≡ beside the map above 340 px and the mode name shown there; failed on the old CSS
  (both checks), passes now. `touch.cjs` B-089 check expects 3 bank rows at 390. Landscape looked fine (844×390 shot).

## Session 291 — Build: S-98b Version history paging; owner lifts the gameplay hold (v1.21.232, D-355)
- `history.js`: one "Older versions" tap loads parts until ≥ 20 new entries or none left (`gen` checked after each
  fetch). `history.cjs`: 24 → 46 → 71 entries, no repeats; on the old code 24 → 33 → 41 (fails), passes now.
- Owner (chat): keep building gameplay until the store setup → D-355; Design 292 plans M28.

## Session 292 — Design: M28 the Knot planned, S-99a…c specced (v1.21.233, D-356, D-357)
- Probe (node, 32 seeds × 160 / 256, ~1 900 Veil / Deep rock cells): the 8 cells round one hold 7.4 solid (hp Veil
  11.5, Deep 19: ~4 / ~7 s of beam at a mid build); distance 2: 13.6 (21.5 / 34). Half have an open cell within 2,
  so sites must be sealed 5×5.
- Play-test (Playwright 1280×720, a Veil cell with its 8 neighbours carved, WASD round it): the core drives the whole
  loop (cells 157,130 → 157,132 → 155,132 → 155,130), and the islet reads as a lone square in a square moat; plain
  rock, so S-99b1 gives the knot its own mark. No bugs found.
- D-356: M28 = the Knot (isolate: an 8-connected island ≤ 9 frees it; a hit shatters it). D-357: S-98c first; a
  milestone's minor follows ship order (M28 or M27, whichever first, is v1.22). Q-069 (pay by islet size) opened.
- New parts: `04-Roadmap-8`, `07-Build-Specs-41`.

## Session 293 — Build: S-98c desktop ✦ strip inline after the count (v1.21.234, D-358)
- `placepick.cjs` gains a desktop check (Beacon + Relay carried; 1280×720, 1440×900, both text sizes: strip and count
  boxes apart, both inside ✦). It failed on the old CSS at Large text only (count bottom 202.5 vs strip top 200).
- Fix: strip static + inline on desktop, before the key hint. `hudzone.cjs` still passes. Screenshot 1280×720:
  "✦ 2 ⊕ B" on one line, button wider, nothing overlapping. No bugs found beyond the spec's.
- `04-Roadmap-7` S-98a was built (v1.21.229) but unticked: ticked.
