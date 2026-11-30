# 07 — Build Specs, part 26: S-79d1b2, the Guide, map zoom (Design 208, D-253 / D-254)

Continues `07-Build-Specs-25.md`. S-79d1b2 replaces S-79d1b (`07-…-25`); S-79d2 (`07-…-24`) keeps its text plus the
read below. S-81 and S-82 are the owner's session-207 asks (`04-Roadmap-6.md`), in that order after M20.

## S-79d1b2 — B-123 fix for hunters, Surge retune read at 32 seeds (D-253)
- Superseded by **S-79d1b3** (`07-…-27`, D-258): Build 211 found no knob at 4 %; the text below is the record.
- **Fix:** `beam.js` castBeam and pulseFoe: a *hunter* (in `game.hunters`) on the core is hit at the nose (t0 ≥ −NOSE,
  t = max(0, t0)); every other foe keeps t ≥ 0 (D-250: the all-foe fix breaks Lens and Burrower). `beam.cjs`: a hunter
  1 / 6 px ahead of the centre takes Focus and a full Pulse, one 14 px behind takes neither, a Glitch on the core takes
  neither (fails on today's code for the first, passes for the last).
- **Start from D-250's set:** `HUNTER_TIER_MAX` 3, `PINCER_DMG` 9. Design 208 measured it (Deep Surge, 32 seeds):
  cost −0.4 % (sd 8 % a seed). Deep Surge hunters must cost for real, not by a lucky 8-seed draw.
- **Read every knob at 32 seeds first** (`huntrun --rings=deep --mode=surge --no-echo --seeds=32`, ~2 min): a try
  passes this step when the 32-seed Deep Surge cost is ≥ 4 % (≈ 2 standard errors). Order, one knob at a time, all
  rings and both modes alike (no Deep-only rule): hunter hp × 1.5 (new `HUNTER_HP_MUL`, Surge and Drift), `TRACER_DMG`
  8 → 12, `PINCER_DMG` 9 → 12. Then the 16-seed gate run (band, floor, ceiling, Decoy, Feint), then full smoke.
- **Gates this change reaches** (the D-250 rule: name them all; each in `gates.cjs`): S-64 Lens (`eventrun --call`),
  `biomefoe` ×3 (Kiln, Shoal: the Burrower gap, Wards), S-71 Echo orders (`echobot --orders`), S-74a / S-74b2a Deep 8 seeds,
  S-78b2b Deep 16 seeds, S-74b2b2 / S-77b / S-78d full 16-seed run, S-79d1 `--why`, B-124 `--seed` runs, bosses
  (`bossrun` ×2, hunters off there: confirm). The try-list with every gate line goes in `09`.
- **Tool (report only, no gate change):** each huntrun cost row also prints the per-seed sd and the standard error
  (`± x %`), so an 8-seed floor reads beside its noise. Smoke asserts the ± value on a fixed seed set (D-249 rule).
- If no knob reaches 4 % at 32 seeds: nothing merges; the tool line ships alone and Design 212 decides (Q-053 reopens).

## S-79d2 — add-on (D-253)
- Before joining smoke, read the Weave line at 32 seeds per mode. Saving ≤ 0 in a mode: one knob, `WEAVE_LIFE_S` 30 /
  60 then `WEAVE_BOT` 3 / 8, each at 32 seeds; none in band → Design takes Q-052 again. No bound is loosened.

## S-81 — Guide in the menu (owner, session 207; D-254)
- **Where:** a `Guide` button on the title screen under Settings (the in-game ≡ already opens it), a dialog built like
  Settings (`#guide`, header + ✕, Escape closes, focus returns to the button). New `guide.js`; text in it, not HTML.
- **Cards** (glyph, name, one line, the current key from the bindings, so a rebind shows): ♪ mute, ≡ menu, the minimap
  (map), ◎ Scanner, ◇ Echo order, ❖ call a rift, ⟂ beam mode, ✦ place, Core Matrix. A button the player has not
  unlocked shows its glyph dim and "Unlocks later" (no spoiler of where). Touch hides keys (as the HUD does, D-050).
- Then **Drift / Surge** (two lines, equal weight, the mode cards' words) and **resources**: ◆ ▲ always; ● ≈ ⬟ only
  once banked (the HUD's own rule). No first-time labels yet (later, if the owner asks).
- **Smoke (`guide.cjs`):** opens from the title and from ≡; one card per button listed; a rebind changes the shown key;
  no horizontal overflow at 320 × 568 and 844 × 390, text ≥ 12 px (large text on: ≥ 15); a locked button is dim;
  Escape closes. One screenshot at phone size, viewed. Fails on old code (no `#guide`).

## S-82 — Map zoom + pan (owner, session 207; D-254)
- **Seen (Design 208, 390 × 844, a new 256 world):** the map is 358 px for 160 cells (2.2 px a cell); what a new player
  has explored is a ~30 px blob. Zoom is the fix, not a bigger canvas.
- **View:** `miniWindow(w, cx, cy, size, cells)` takes a centre and a window in cells; the map view keeps `{cx, cy,
  cells}` from `MINIMAP_WINDOW_CELLS` down to 32 (steps × 2 / ÷ 2 per wheel notch; pinch is continuous, clamped). Pan
  clamps the window inside the world. Opening the map resets it to today's view (centred on the core); not saved.
- **Input:** touch: one finger drags (pans), two pinch (zoom about the midpoint); desktop: wheel zooms about the cursor,
  a drag pans. A tap (≤ `MAP_TAP_MS`, ≤ `MAP_TAP_PX`, one finger, no pinch in the gesture) or a still click closes;
  a drag or pinch never does. A ⌖ button (≥ 44 px, top-right of the map) re-centres and resets the zoom, shown only
  when zoomed or panned; its tap never closes the map.
- **Legend:** rebuilt when the window changes (the kinds inside it, S-76). Marks keep their pixel size at any zoom.
- **Smoke (`mapzoom.cjs`):** a pinch out halves the window; a drag moves its centre and closes nothing; a tap closes;
  ⌖ resets; the window never leaves the world; wheel on desktop; reopen = default view. Fails on old code.
- Cut: a saved zoom, zoom on the HUD minimap, map pins / notes.

## S-83 — HUD card (D-255, Q-054; built in session 209)
- Card: bank (2 columns desktop, 3 phones) | Cargo ring (cyan, amber full) + Hull ring (orange, Surge), chips under.
- Quiet after `HUD_QUIET_S` with no change unless pinned (Always show, full, hull ≤ ½ in Surge, Nexus); "+n" badges.
- Checks (`hudcard.cjs`): the rules on stub states, the live fade and wake, the setting saved, phones 568×320 /
  844×390 / 390×844 with Large: five 4-digit kinds, "+120" each and the hull ring clear every button and the minimap.
