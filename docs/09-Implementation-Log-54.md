# 09 — Implementation Log, part 54

Continues `09-Implementation-Log-53.md` (part 53 at 7.7 KB after session 420). Newest at the end.

## Session 421 — Build: S-119a the long way home, said (v1.39.362, D-510)
- New `haul.js` + `haul.cjs` (node both modes, browser 1280 × 800 and 390 × 844). `hintwrap` sweeps the two new lines and the old one it can no longer read from `hint()`.
- **The spec's Nexus words didn't fit the screen:** "Tap Craft" names a button that isn't there; Craft is a tab of the Core Matrix sheet. Now the line says both steps, two lines at most at
  320 × 568 Large.
- **Two holes in the spec's rule, closed before building:** a hold robbed and refilled is one trip, not two; and inside 24 cells a Relay can't be placed, so the arrow's line comes back.
- Screenshots viewed (out, Nexus, Craft at 390; Nexus at 1280): one line each; the Relay row is six lines on a phone, the longest of the five, and all five still show.
- No bugs found.
