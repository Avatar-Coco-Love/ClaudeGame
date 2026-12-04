# 07 — Build Specs, part 40: small fixes while M27 waits (Design 287, D-351)

M27's open slices (S-96e / f / g2) wait on the owner (Q-067 / Q-068) and D-322 holds new gameplay milestones until M27 ✅.
Design 287 play-tested the new HUD (S-97a…c) from `HUD_SHOT` screenshots at 14 viewports (desktop 1280×720 / 1440×900,
landscape 844×390, portrait 320…412, tablets 768×1024 / 1024×768 / 1024×600): clear of the aim zone, the map and each
other; ♪ ≡ read as a pair everywhere. Two rough edges seen: the ✦ count touches its S-95 strip on desktop, and a tablet
with a keyboard still can't rebind (Q-023). These slices are patches (no milestone), one PR each, order a → b → c.

## S-98a — Keys rebinding on a touch device once a hardware key is pressed (D-352, closes Q-023)
- `input.js`: a `keydown` outside a text field (the same skip as the textarea rule) sets `input.sawKeys = true`
  (session only, not saved: a keyboard tablet presses a key before it opens Settings).
- `keysui.js` `opened()`: hide `#keys-row` only when `input.usingTouch && !input.sawKeys`. Nothing else changes: the
  touch HUD stays glyph-only (`body.touch` hides key badges); hints and toasts keep their touch wording.
- Tests (`keys.cjs`): a touch context (`hasTouch`, coarse) shows no Keys row; after `keyboard.press('KeyW')` on the
  canvas, reopened Settings shows it and a rebind works; typing in the Feedback textarea alone doesn't show it.
  Must fail on today's code (the row stays hidden).

## S-98b — Version history: "Older versions" loads at least 20 entries a tap
- Design 272's note: each tap adds one archive part (5–10 entries; ~37 parts back to v0.1), so reaching early
  versions takes ~30 taps. `history.js`: one tap keeps loading parts until ≥ 20 new entries were added or none are
  left (one `busy` guard, one `gen` check after each fetch; a failed fetch stops the tap with the existing note).
- Tests (`history.cjs`): one tap adds ≥ 20 entries (or reaches the last part); a second tap continues where it
  stopped (no repeated version heading); close during the loop leaves no late entries (B-146's race). Must fail on
  today's code (one part a tap).

## S-98c — Desktop ✦: the S-95 strip clear of the count
- Seen at 1280×720: the count "1" sits on the strip "(+)" (`#place-more` is absolute at `bottom: 1px`, the count
  inline in the centre). Measure first at text size 1 and the largest (`--ts`); on desktop (`body:not(.touch)`)
  make the strip inline after the count, before the key hint (static, 10 px, opacity .55), so the button grows
  wider, not taller. Touch keeps today's badge count and bottom strip (measured clear in the crop at 1024×768).
- Tests (`placepick.cjs`): with a Beacon and a Relay carried, at 1280×720 and 1440×900 and both text sizes, the
  strip's box and the count's box don't intersect and both sit inside the button; `hudzone.cjs` still passes (the
  wider ✦ in the 1280×720 rows). Must fail on today's CSS. One screenshot 1280×720.
