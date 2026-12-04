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
