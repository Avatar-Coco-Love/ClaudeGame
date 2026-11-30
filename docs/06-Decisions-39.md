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

## D-256 — Settings → Faceted rock switch (owner idea, session 210; S-84)
- Owner: "that faceted shader … an on/off option in the settings?". A switch `settings.facets` (default on, old
  settings load on) in Settings; `renderer.facetsOn()` = switch on and graphics not Low (D-251 unchanged: Low never
  facets). A change repaints every chunk once (`setFacets`). Settings only, no save change.
- No subtitle on the row and rows 44 px under 600 px tall: eleven rows fit 320×568 with no scroll (531 / 531 px).
- Rejected: a fourth Graphics step (mixes look with speed; Auto would have to pick it); a facet strength slider
  (S-80 cut tuning knobs from the player); off by default (the owner picked the look in S-80).
- B-128 (owner, session 210): merged with `S-80 facets ≤ 3 ms` red, as main is red on it in the same container;
  Audit 214 replaces the cap with S-80's frame-time measure (`perf.cjs` mining p95 +10 %). The only such exception.

## D-257 — S-79d1b2: no knob reaches 4 % at 32 seeds; only the ± tool line ships (Build 211)
- Read (`huntrun --rings=deep --mode=surge --no-echo --seeds=32`, hunter-only B-123 fix + tier 3 + Pincer 9): base
  −0.4 %; + `HUNTER_HP_MUL` 1.5 → 2.1 ± 2.7 %; + `TRACER_DMG` 12 → 3.4 ± 2.6; + `PINCER_DMG` 12 → 3.7 ± 2.6 (sd ~15 %
  a seed). Single knobs on the base: Tracer 12 0.9 ± 1.8, Pincer 12 0.2 ± 1.8. Main today: 0.6 ± 2.0 (sd 11 %).
- So, per the spec's last line: the fix and retune stay out; `huntrun` prints `± se (sd a seed)` per cost row
  (`tools/huntstat.mjs`, smoke asserts it on a known input, D-249 rule). Q-053 reopens for Design 212.
- Seen: hp × 1.5 raises the per-seed sd (11 → 15 %), so 4 % is ~1.5 SE, not the 2 SE the spec assumed (sd 8 %).
- Rejected: shipping the 3.7 % stack (under the bar the spec set; Design decides the bar, not Build), more knobs
  past the list (D-253: one list, then Design), keeping the B-123 `beam.cjs` check alone (it fails without the fix).
