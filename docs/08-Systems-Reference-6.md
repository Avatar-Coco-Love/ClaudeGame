# 08 — Systems Reference, part 6

Continues `08-Systems-Reference-5.md` (part 5 at 8.0 KB after Build 390). Same rule: one line per system; a new system's
line, or a later addition to an earlier line, goes here.
- **Refract** (S-113a, D-470): `prismwall.js` `refractCost` / `canRefract` → `game.buy(id, { refract })`: a normal Core
  Matrix level short only of ▲ pays `REFRACT_RATE` (12) ◆ per missing ▲, the bank's ▲ first; `main.js` `upgradeRow` adds
  the "or ◆n" button. `prismHint` names it; the wall line outranks knot / temper / heat / anomaly (B-178). `refract.cjs`;
  `tools/pacerun.mjs` prints the longest upgrade gap (S-113c makes it a gate).
- **Haptics** (S-113b, D-472): `haptics.js` `setupHaptics` wraps the Audio cues `break` / `depositDone` / `upgrade` / `hurt`
  / `spireRelit` with `navigator.vibrate` (`HAPTICS`, `config-2.js`; a break at most once per 90 ms); touch input + the
  Settings `vibration` key (default on, not the save). The row hides without touch or vibrate. `haptics.cjs`.
- **Pause menu** (S-114a, D-473): `pausemenu.js`, `#pause`: Esc in play with no layer open (`back.top() === 'play'`); one
  `back.js` layer, so Esc / back / Resume closes it, and Settings / Guide open over it. The world holds still. ≡ still goes
  straight to the title. `menus.cjs`.
- **Menu sound** (S-114a): `menusound.js`: the first press anywhere unlocks audio; the title plays the Hearth's Drift bed
  (`TITLE_MUSIC`); title and sheet buttons tick (`audio.ui()`), Buy buttons keep their own sound.
- **You on the map** (S-114a): `hud.js` `drawYou`, over every mark. The map view is up to `MAP_MAX_PX` (1200); past
  `MAP_BASE_PX` (560) its marks scale with it; landscape keeps `MAP_SIDE_PX` each side for the legend. Keys: M map, N mute;
  `keys.js` `mapOnM` swaps an old saved pair once (`settings.keysV` 2, not the world save).
