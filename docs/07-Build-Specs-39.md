# 07 — Build Specs, part 39: the HUD buttons leave the space under the map (Design 282, D-346)

Owner (chat, 2026-12-04): "those buttons under the map could go somewhere else, the sound/settings buttons could maybe
go left of the map, one on top of the other, and all those other buttons could go downward in line with the mining type
button … they could just extend down from that." Mock-ups over the live game; owner: "go with the ones you think".
Each slice is one PR, usable end to end on its device class; the others keep today's layout until built. All CSS in
`style.css` (no JS layout); `tests/hudzone.cjs` (aim zone, no overlap, ≥ 44 px, on screen) must pass every slice.
Numbers below are measured (top 12 px, 44 px buttons, 8 px gaps; minimap 96 px ≤ 480 wide, 140 px wider).

## S-97a ✅ (v1.21.224) — Portrait touch: ♪ ≡ left of the map, the actions one column under it (min-height 481, `body.touch`)
- Grid on `.top-right` (ltr): column 1 = ♪ over ≡ (`.buttons` stacked, 8 px gap) left of the minimap; column 2 =
  minimap, then ⟂ ◎ ✦ ◇ ❖ top to bottom, each 44 × 44 glyph-only, right edges flush with the minimap's.
  `.pair` stays `display: contents`; ✦ keeps its count badge and S-95 strip (position relative).
- The 1 s mode name (D-238) shows LEFT of ⟂, vertically centred (`right: calc(100% + 8px)`), not below it.
- **Fold** where the column would reach the aim zone (bottom 12 + map + 8 + 5·44 + 4·8 > h/2; e.g. 360×640 → 368 >
  320, 1024×768 tablet → 412 > 384): two 44 px columns under the map, ⟂ ◎ / ✦ ◇ / ❖ (⟂ ✦ ❖ on the right edge).
  Media: `(max-width: 480px) and (max-height: 800px)` or `(min-width: 481px) and (max-height: 840px)` (≈ 40 px kept
  for a notch inset). Folded, the mode name sits left of ◎ (`right: calc(100% + 60px)`); if hudzone finds it on the bank
  at 320 wide, it falls back to the toast, as short landscape does (D-238).
- Tests: hudzone VPS add 360×640 and 375×667 (touch); new check: ♪ above ≡, both left of the minimap; actions in
  order ⟂ ◎ ✦ ◇ ❖ top to bottom (column) or rows ⟂ ◎ / ✦ ◇ / ❖ (folded); mode name left of ⟂ and on no HUD box.
  Fails on today's row. Screenshot 390×844 and 360×640, look once. Full smoke (bank / chip clearance tests measure the HUD).

## S-97b ✅ (v1.21.226, D-349) — Landscape touch: two rows left of ♪ ≡ (max-height 480, `pointer: coarse`)
- ♪ over ≡ left of the minimap (as S-97a); left of them two rows: row 1 ✦ ◎ ⟂ (⟂ nearest ♪), row 2 ❖ ◇ (◇ under ⟂).
  The absolute `top: 52px` placements of ✦ (S-16) and ❖ (S-63) go: all five sit in the grid. Mode name stays on the
  toast (D-238). Rows are 96 px tall, far above the aim zone (from h/2 = 160 at 568×320).
- Also touch tablets ≤ 640 tall (`min-width: 481px`): at 1024×600 S-97a's fold puts ❖ in the aim zone (B-150, audit 284).
- Tests: hudzone (844×390, 568×320, + 1024×600; 1024×768 is S-97a's) + a row-order check; bank-clearance tests at 568×320 and
  740×360 (the two rows are narrower than today's row). One screenshot 844×390.

## S-97c ✅ (v1.21.227, D-350) — Desktop (mouse): ♪ ≡ left of the map, actions one column under it
- Same grid as S-97a; actions keep their names and key hints (⟂ Focus Q, ◎ F, ✦ 0 B, ◇ R, ❖ C), right-aligned under
  the map. Measured (mock, 1280×800): the column's ❖ ends at 412 px, into the aim zone from 400; at 1280×720 (hudzone)
  from 360. So below `max-height: 840px` the column folds: ⟂ alone, then ◎ ✦, then ◇ ❖ (bottom 308 px).
- Tests: hudzone 1280×720 (folded) + a 1440×900 viewport (column) with the order check. One screenshot each.

## Rejected (D-346)
- Labelled wide buttons under the map on phones ("Option B": glyph + word, map-wide): the column is 3× as wide and
  covers the right third of a phone's play area; glyphs + the 1 s name already teach the mode.
- The plain one-column layout in landscape: in the 844×390 mock-up it runs into the aim zone and ❖ leaves the screen.
