# 08 — Systems Reference, part 6

Continues `08-Systems-Reference-5.md` (part 5 at 8.0 KB after Build 390). Same rule: one line per system; a new system's
line, or a later addition to an earlier line, goes here.
- **Refract** (S-113a, D-470): `prismwall.js` `refractCost` / `canRefract` → `game.buy(id, { refract })`: a normal Core
  Matrix level short only of ▲ pays `REFRACT_RATE` (12) ◆ per missing ▲, the bank's ▲ first; `main.js` `upgradeRow` adds
  the "or ◆n" button. `prismHint` names it; the wall line outranks knot / temper / heat / anomaly (B-178). `refract.cjs`;
  `tools/pacerun.mjs` prints the longest upgrade gap (S-113c makes it a gate).
