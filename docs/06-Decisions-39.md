# 06 — Decisions log, part 39

Continues `06-Decisions-38.md` (part 38 neared the 8 KB cap at D-254; same rules: supersede, never edit; list rejected
alternatives). D-255 on.

## D-255 — Q-054: the HUD card is mockups D + E (owner pick, session 209); S-83 built
- Owner: "a combination of D & E; card with ring gauges, shows on change, with a setting to always show". So the
  top-left panel is a card (`hudcard.js`): bank | ring gauges (Cargo; Hull in Surge only) with chips below on desktop;
  phones stack bank (3 columns) / 34 px rings, labels beside / chips: as wide and about as tall as the old panel.
- Shows on change: the card fades to opacity 0 `HUD_QUIET_S` (4 s) after the last change to anything it shows (bank,
  cargo, cap, hull, mode, buffs, Echo order). Pinned up: Settings → Always show HUD (`settings.hudAlways`, default
  off), full cargo, hull ≤ `HUD_HULL_PIN` (½) in Surge, inside the Nexus ring. Opacity only: no layout moves.
- E's "+n": a badge over each bank count raised in the current run of changes (cleared HUD_QUIET_S after the last
  bank change), so a streamed deposit reads as one sum.
- Rejected: "+n" inline (5 kinds × 4 digits ran the card under ◎ ⟂ at 568×320) or as chips (a tall column in
  portrait); a dim instead of a fade (owner: "shows on change"); hiding hull until a hit (E: D shows it in Surge, and
  a hit wakes the card anyway); a new save field (it is a setting, not world state); Always show on by default.
